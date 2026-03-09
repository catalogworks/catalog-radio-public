// Hooks
import { useState, useEffect, useRef, useCallback } from "react";
import { usePageName } from "./usePageName";

// Utils
import { captureException, setContext } from "@sentry/nextjs";

// Constants
import { NOTIFICATIONS_PAGE } from "@/constants/mixpanel";
import { FILTERED_TYPES } from "@/utils/notifications";
import { IS_PROD_ENV } from "@/constants/env";

// Types
import type { Address } from "viem";

interface UseNotificationsCountProps {
  userId: Address | null;
  jwt: string | null;
}

interface NotificationsCountState {
  isLoading: boolean;
  isError: boolean;
  count?: number;
}

const INITIAL_RECONNECT_DELAY = 500; // 500ms for faster initial recovery
const MAX_RECONNECT_DELAY = 30000; // 30 seconds
const MAX_CONSECUTIVE_FAILURES = 5; // only show error after 5 consecutive failures
const PERSISTENT_FAILURE_SAMPLE_RATE = 10; // sample at the threshold and then every N attempts thereafter

// Safe, once-computed count of filtered types for Sentry context
const FILTERED_TYPES_COUNT = (() => {
  if (Array.isArray(FILTERED_TYPES)) return FILTERED_TYPES.length as number;
  if (typeof FILTERED_TYPES === "string") {
    try {
      const parsed = JSON.parse(FILTERED_TYPES);
      return Array.isArray(parsed) ? parsed.length : undefined;
    } catch {
      return undefined;
    }
  }
  return undefined;
})();

export const useNotificationsCount = ({
  userId,
  jwt,
}: UseNotificationsCountProps): NotificationsCountState => {
  const [state, setState] = useState<NotificationsCountState>({
    count: undefined,
    isLoading: true,
    isError: false,
  });

  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const reconnectDelayRef = useRef(INITIAL_RECONNECT_DELAY);
  const abortControllerRef = useRef<AbortController | null>(null);
  const consecutiveFailuresRef = useRef(0);

  const isNotificationsPage = usePageName() === NOTIFICATIONS_PAGE;

  const connectAndStream = useCallback(async () => {
    // ensure previous connection attempt is aborted if it exists
    abortControllerRef.current?.abort();

    // create new AbortController for this connection attempt
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    // clear pending reconnect timeouts
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    // set loading state only if we're not already connected or receiving data
    setState((prev) => ({
      ...prev,
      isLoading: prev.count === undefined,
      isError: false,
    }));

    try {
      const endpoint = new URL(
        `notifications/sse/unread/count/${userId}?filterDuplicateUserFollows=true`,
        process.env.NEXT_PUBLIC_NOTIFICATIONS_ENDPOINT,
      );

      endpoint.searchParams.set("filterEnv", IS_PROD_ENV ? "prod" : "dev");
      endpoint.searchParams.set("filterTypes", FILTERED_TYPES);

      const res = await fetch(endpoint, {
        headers: {
          Accept: "text/event-stream",
          Authorization: `Bearer ${jwt}`,
        },
        signal: signal,
        cache: "no-store",
      });

      if (signal.aborted) return; // abort if the request was cancelled

      if (!res.ok) {
        setContext("SSE response", {
          status: res.status,
          statusText: res.statusText,
          userId,
        });
        throw new Error(`HTTP error — status: ${res.status}`);
      }

      const reader = res.body?.getReader();

      if (!reader) throw new Error("No reader found");

      // reset reconnect delay and consecutive failures on successful connection
      reconnectDelayRef.current = INITIAL_RECONNECT_DELAY;
      consecutiveFailuresRef.current = 0;
      // clear error state on successful (re)connection (avoid redundant renders)
      setState((prev) =>
        prev.isError || prev.isLoading
          ? { ...prev, isError: false, isLoading: false }
          : prev,
      );
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();

        if (signal.aborted) {
          reader.releaseLock();
          break;
        }

        if (done) {
          // stream closed by server
          // throw error to handle reconnection
          throw new Error("SSE Stream closed by server");
        }

        const chunk = decoder.decode(value, { stream: true });
        const messages = chunk.split("\n\n").filter((msg) => msg.trim() !== "");

        for (const message of messages) {
          const lines = message.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const messageData = line.substring(6).trim();

              try {
                if (messageData === "heartbeat") return; // skip heartbeat messages

                const data = JSON.parse(messageData);

                // only update state if we receive an unread notification count message
                if ("count" in data) {
                  setState({
                    count: data.count,
                    isLoading: false,
                    isError: false,
                  });
                } else {
                  // set loading false
                  // this should also catch heartbeat messages
                  setState((prev) => ({
                    ...prev,
                    isLoading: false,
                  }));
                }
              } catch (error) {
                setContext("SSE message", { messageData, userId });
                captureException(error);
                console.error(
                  "Error parsing SSE data:",
                  error,
                  "messageData:",
                  messageData,
                );
              }
            }
          }
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        console.log("SSE connection aborted");
        // do not reconnect on intentional abort signals
        return;
      }

      // increment consecutive failures counter
      consecutiveFailuresRef.current += 1;

      // distinguish between temporary drops and persistent failures
      const isPersistentFailure =
        consecutiveFailuresRef.current >= MAX_CONSECUTIVE_FAILURES;

      if (isPersistentFailure) {
        const attempts = consecutiveFailuresRef.current;
        const rate = Math.max(1, PERSISTENT_FAILURE_SAMPLE_RATE);
        const overThreshold = attempts - MAX_CONSECUTIVE_FAILURES;
        const shouldSample = overThreshold >= 0 && overThreshold % rate === 0;

        if (shouldSample) {
          console.error(
            `SSE connection error (${attempts} consecutive failures):`,
            error,
          );

          // Capture with additional context; avoid mutating global scope
          captureException(error, {
            ...(userId ? { user: { id: userId } } : {}),
            contexts: {
              sse: {
                attempts,
                reconnectDelay: reconnectDelayRef.current,
                filteredTypesCount: FILTERED_TYPES_COUNT,
              },
            },
            tags: {
              feature: "notifications",
              channel: "sse",
              hook: "useNotificationsCount",
            },
          });
        } else {
          const untilNext = rate - (overThreshold % rate);
          if (!IS_PROD_ENV) {
            console.debug(
              `SSE persistent failure attempt ${attempts}; next report in ${untilNext} attempts`,
            );
          }
        }
      } else {
        console.log(
          `SSE temporary connection drop (attempt ${consecutiveFailuresRef.current}), reconnecting...`,
        );
      }

      // only set error state after multiple consecutive failures
      // preserve the last known count during temporary drops
      setState((prev) => ({
        ...prev,
        isLoading: false,
        isError: isPersistentFailure,
      }));

      // schedule reconnect attempt
      reconnectTimeoutRef.current = setTimeout(() => {
        reconnectDelayRef.current = Math.min(
          reconnectDelayRef.current * 2,
          MAX_RECONNECT_DELAY,
        );
        connectAndStream(); // reconnect
      }, reconnectDelayRef.current);
    }
  }, [userId, jwt]);

  useEffect(() => {
    if (!userId || !jwt || isNotificationsPage) {
      setState({ count: undefined, isLoading: false, isError: false });

      // clean existing connection/reconnection attempts
      abortControllerRef.current?.abort();

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      // reset delay and consecutive failures
      reconnectDelayRef.current = INITIAL_RECONNECT_DELAY;
      consecutiveFailuresRef.current = 0;
      return;
    }

    connectAndStream();

    return () => {
      // abort any ongoing fetch requests
      abortControllerRef.current?.abort();

      // clear scheduled reconnect attempts
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      // reset delay and consecutive failures
      reconnectDelayRef.current = INITIAL_RECONNECT_DELAY;
      consecutiveFailuresRef.current = 0;
    };
  }, [userId, jwt, isNotificationsPage, connectAndStream]);

  return state;
};
