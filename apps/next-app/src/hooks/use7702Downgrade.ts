// Constants
import { IS_PROD_ENV } from "@/constants/env";
import { base, baseSepolia } from "viem/chains";

// Hooks
import { useMemo, useState, useEffect, useCallback, useRef } from "react";
import { useAccount, useClient } from "wagmi";
import { usePrivyLogin } from "./usePrivyLogin";
import { useCapabilities } from "wagmi";
import { useSign7702Authorization, useWallets } from "@privy-io/react-auth";
import { useUser } from "@/store/UserContext";

// Actions
import { getCode } from "viem/actions";
import { create7702UpgradeJob } from "@/actions/smartwallet";
import { captureException } from "@sentry/nextjs";
import { zeroAddress } from "viem";

interface Authorization7702State {
  signature: null | Returned7702Signature;
  isLoading: boolean;
  error: Error | null;
  isCompleted: boolean;
  lastAttempt: number | null;
  isAlreadyDowngraded: boolean;
  checkingDowngradeStatus: boolean;
  executionJobId: string | null;
}

export type Returned7702Signature = Awaited<
  ReturnType<ReturnType<typeof useSign7702Authorization>["signAuthorization"]>
>;

const STORAGE_KEY_PREFIX = "7702_revert_authorization";
const RETRY_DELAY = 5000; // 5 seconds
const MAX_RETRIES = 3;

/**
 * This hook manages the 7702 downgrade signature process for embedded wallets.
 * It handles signature generation, downgrade status checking, and local storage persistence.
 */
const use7702DowngradeSignature = () => {
  const { isEmbeddedWallet } = usePrivyLogin();

  const { ready } = useWallets();

  const { userId } = useUser();

  const { chainId } = useAccount();
  const client = useClient();

  const { data: availableCapabilities } = useCapabilities({
    account: userId ?? undefined,
  });

  const { signAuthorization } = useSign7702Authorization();

  // Prevent multiple simultaneous signature attempts
  const signingRef = useRef(false);
  const retryCountRef = useRef(0);

  const chain = IS_PROD_ENV ? base : baseSepolia;

  // Generate a unique storage key based on address and chain
  const storageKey = useMemo(() => {
    if (!userId || !chainId) return null;
    return `${STORAGE_KEY_PREFIX}_${userId}_${chainId}`;
  }, [userId, chainId]);

  // Initialize state with persisted data if available
  const [state, setState] = useState<Authorization7702State>(() => {
    if (typeof window === "undefined" || !storageKey) {
      return {
        signature: null,
        isLoading: false,
        error: null,
        isCompleted: false,
        lastAttempt: null,
        isAlreadyDowngraded: false,
        checkingDowngradeStatus: false,
        executionJobId: null,
      };
    }

    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === "object" && parsed.signature) {
          // Convert string values back to BigInt
          const signature = {
            ...parsed.signature,
            v: parsed.signature.v
              ? BigInt(parsed.signature.v)
              : parsed.signature.v,
            yParity: parsed.signature.yParity
              ? BigInt(parsed.signature.yParity)
              : parsed.signature.yParity,
          };

          return {
            signature,
            isLoading: false,
            error: null,
            isCompleted: !!signature,
            lastAttempt: parsed.lastAttempt || null,
            isAlreadyDowngraded: false, // Will be checked separately
            checkingDowngradeStatus: false,
            executionJobId: parsed.executionJobId || null,
          };
        }
      }
    } catch (error) {
      console.warn("Failed to parse stored 7702 authorization:", error);
    }

    return {
      signature: null,
      isLoading: false,
      error: null,
      isCompleted: false,
      lastAttempt: null,
      isAlreadyDowngraded: false,
      checkingDowngradeStatus: false,
      executionJobId: null,
    };
  });

  // Check if wallet is already upgraded (has no code delegation)
  const checkDowngradeStatus = useCallback(async () => {
    if (!userId || !client || !isEmbeddedWallet) return;

    setState((prev) => ({ ...prev, checkingDowngradeStatus: true }));

    try {
      const code = await getCode(client, { address: userId });
      const isDowngraded = code === undefined || code === "0x";

      if (!IS_PROD_ENV) {
        console.log(`Wallet ${userId} downgrade status:`, {
          hasCode: !!code && code !== "0x",
          code: `${code?.slice(0, 10)}...`,
          isDowngraded,
        });
      }

      setState((prev) => ({
        ...prev,
        isAlreadyDowngraded: isDowngraded,
        checkingDowngradeStatus: false,
      }));
    } catch (error) {
      console.error("Failed to check wallet upgrade status:", error);
      setState((prev) => ({
        ...prev,
        checkingDowngradeStatus: false,
        isAlreadyDowngraded: false, // Default to false on error to allow retry
      }));
    }
  }, [userId, client, isEmbeddedWallet]);

  // Check upgrade status when address or chain changes
  useEffect(() => {
    if (ready && userId && client && isEmbeddedWallet) {
      checkDowngradeStatus();
    }
  }, [userId, client, isEmbeddedWallet, checkDowngradeStatus, ready]);

  // Persist state to localStorage
  useEffect(() => {
    if (storageKey && (state.signature || state.lastAttempt)) {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify(
            {
              signature: state.signature,
              lastAttempt: state.lastAttempt,
              executionJobId: state.executionJobId,
            },
            (_key, value) =>
              typeof value === "bigint" ? value.toString() : value,
          ),
        );
      } catch (error) {
        console.warn("Failed to persist 7702 authorization state:", error);
      }
    }
  }, [storageKey, state.signature, state.lastAttempt, state.executionJobId]);

  const isSignatureRequired = useMemo(() => {
    // Wait for Privy to be ready before making any decisions
    if (!ready) {
      return false;
    }
    // If already upgraded via code check, no upgrade needed
    if (state.isAlreadyDowngraded) {
      return false;
    }

    // If still checking upgrade status, defer decision
    if (state.checkingDowngradeStatus) {
      return false;
    }

    // Check capabilities as secondary indicator
    if (availableCapabilities?.[chain.id]) {
      console.log("Available capabilities:", availableCapabilities[chain.id]);
      if (availableCapabilities?.[chain.id].paymasterService?.supported) {
        console.log("paymaster service is already supported");
        return true; // Already upgraded if paymaster service is supported
      }
    }

    const required = isEmbeddedWallet && !state.isCompleted;
    return required;
  }, [
    isEmbeddedWallet,
    state.isCompleted,
    state.isAlreadyDowngraded,
    state.checkingDowngradeStatus,
    availableCapabilities,
    chain.id,
    ready,
  ]);

  const isExecutionRequired = useMemo(() => {
    if (!ready || !isEmbeddedWallet) return false;
    if (state.isAlreadyDowngraded) return false;
    if (state.checkingDowngradeStatus) return false;

    // Need execution if we have a signature but no execution job ID
    const required =
      state.isCompleted && state.signature && !state.executionJobId;
    return required;
  }, [
    ready,
    isEmbeddedWallet,
    state.isCompleted,
    state.signature,
    state.executionJobId,
    state.isAlreadyDowngraded,
    state.checkingDowngradeStatus,
  ]);

  const shouldRetry = useMemo(() => {
    if (
      !state.error ||
      state.isCompleted ||
      retryCountRef.current >= MAX_RETRIES
    ) {
      return false;
    }

    if (!state.lastAttempt) return true;

    return Date.now() - state.lastAttempt > RETRY_DELAY;
  }, [state.error, state.isCompleted, state.lastAttempt]);

  const sign7702Downgrade =
    useCallback(async (): Promise<Returned7702Signature | null> => {
      // Prevent duplicate calls
      if (signingRef.current || state.isLoading || state.isCompleted) {
        return state.signature;
      }

      if (!isSignatureRequired) {
        return null;
      }

      signingRef.current = true;

      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));

      try {
        // set to 0 address to remove any existing delegation
        const signature = await signAuthorization({
          contractAddress: zeroAddress,
          chainId: chain.id,
        });

        setState((prev) => ({
          ...prev,
          signature,
          isLoading: false,
          isCompleted: true,
          error: null,
          lastAttempt: Date.now(),
        }));

        retryCountRef.current = 0;
        return signature;
      } catch (error) {
        console.error("Error signing 7702 downgrade authorization:", error);

        retryCountRef.current += 1;

        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: error as Error,
          lastAttempt: Date.now(),
        }));

        throw error;
      } finally {
        signingRef.current = false;
      }
    }, [
      isSignatureRequired,
      state.isLoading,
      state.isCompleted,
      state.signature,
      signAuthorization,
      chain.id,
    ]);

  // Auto-trigger signature when conditions are met
  useEffect(() => {
    if (
      isSignatureRequired &&
      !state.isLoading &&
      !state.isCompleted &&
      !signingRef.current &&
      (shouldRetry || !state.lastAttempt)
    ) {
      // Add small delay to prevent immediate execution on mount
      const timer = setTimeout(() => {
        sign7702Downgrade().catch(() => {
          // Error already handled in sign7702Downgrade
        });
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [
    isSignatureRequired,
    state.isLoading,
    state.isCompleted,
    shouldRetry,
    state.lastAttempt,
    sign7702Downgrade,
  ]);

  // Clear stored data when account changes
  useEffect(() => {
    if (storageKey) {
      const currentStored = localStorage.getItem(storageKey);
      if (!currentStored && state.signature) {
        // Reset state if storage was cleared externally
        setState({
          signature: null,
          isLoading: false,
          error: null,
          isCompleted: false,
          lastAttempt: null,
          isAlreadyDowngraded: false,
          checkingDowngradeStatus: false,
          executionJobId: null,
        });
      }
    }
  }, [storageKey, state.signature]);

  // Manual retry function
  const retry = useCallback(() => {
    if (state.isLoading) return;

    retryCountRef.current = 0;
    setState((prev) => ({
      ...prev,
      error: null,
      lastAttempt: null,
    }));
  }, [state.isLoading]);

  // Clear authorization (useful for testing or force re-auth)
  const clearAuthorization = useCallback(() => {
    if (storageKey) {
      localStorage.removeItem(storageKey);
    }
    setState({
      signature: null,
      isLoading: false,
      error: null,
      isCompleted: false,
      lastAttempt: null,
      isAlreadyDowngraded: false,
      checkingDowngradeStatus: false,
      executionJobId: null,
    });
    retryCountRef.current = 0;
  }, [storageKey]);

  // Method to update execution job ID
  const setExecutionJobId = useCallback((jobId: string | null) => {
    setState((prev) => ({ ...prev, executionJobId: jobId }));
  }, []);

  return {
    // State
    signature: state.signature,
    isLoading: state.isLoading,
    error: state.error,
    isCompleted: state.isCompleted,
    isAlreadyDowngraded: state.isAlreadyDowngraded,
    checkingDowngradeStatus: state.checkingDowngradeStatus,
    executionJobId: state.executionJobId,

    // Computed values
    isSignatureRequired,
    isExecutionRequired,
    isEmbeddedWallet,
    ready,
    canRetry: shouldRetry && retryCountRef.current < MAX_RETRIES,
    retryCount: retryCountRef.current,

    // Actions
    sign7702Downgrade,
    retry,
    clearAuthorization,
    checkDowngradeStatus,
    setExecutionJobId,
  };
};

/**
 * This hook handles the execution of the 7702 transaction job
 * It manages the execution state, error handling, and job ID tracking.
 */
const use7702DowngradeExecution = () => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionError, setExecutionError] = useState<Error | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);

  const execute7702Downgrade = useCallback(
    async (
      signature: Returned7702Signature,
      jwt: string,
      userId: string,
      chainId: number,
    ) => {
      setIsExecuting(true);
      setExecutionError(null);

      try {
        const response = await create7702UpgradeJob(
          userId,
          jwt,
          signature,
          chainId,
        );
        setJobId(response);
        return response;
      } catch (error) {
        setExecutionError(error as Error);
        throw error;
      } finally {
        setIsExecuting(false);
      }
    },
    [],
  );

  return {
    isExecuting,
    executionError,
    jobId,
    execute7702Downgrade,
  };
};

/**
 * This hook orchestrates the 7702 downgrade process by combining the signature generation and execution hooks.
 * It provides a single interface to check if the downgrade is required, generate the signature, and execute the upgrade.
 * Downgrades are only automated/executed for embedded wallets.
 * @returns Combined hook for 7702 downgrade signature and execution
 */
export const use7702Downgrade = () => {
  const signature = use7702DowngradeSignature();
  const execution = use7702DowngradeExecution();

  const { jwt, userId } = useUser();

  const executingRef = useRef(false);
  const [lastExecutionError, setLastExecutionError] = useState<Error | null>(
    null,
  );
  const [_lastExecutionAttempt, setLastExecutionAttempt] = useState<
    number | null
  >(null);

  const executeFullDowngrade = useCallback(async () => {
    if (!jwt || !userId) {
      console.warn("JWT or userId not available for 7702 downgrade");
      return null;
    }
    if (!signature.signature) {
      console.warn("No signature available or downgrade not required");
      return null;
    }

    if (executingRef.current) {
      console.warn("Already executing 7702 downgrade, skipping duplicate call");
      return null;
    }

    executingRef.current = true;

    setLastExecutionError(null);
    setLastExecutionAttempt(Date.now());

    try {
      const jobId = await execution.execute7702Downgrade(
        signature.signature,
        jwt,
        userId,
        signature.signature.chainId,
      );

      signature.setExecutionJobId(jobId);
      setLastExecutionError(null);
      return jobId;
    } catch (error) {
      console.error("Error executing full 7702 downgrade:", error);
      setLastExecutionError(error as Error);
      throw error;
    } finally {
      executingRef.current = false;
    }
  }, [
    signature.signature,
    execution.execute7702Downgrade,
    signature.setExecutionJobId,
    jwt,
    userId,
  ]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    const shouldExecute =
      signature.isExecutionRequired &&
      !execution.isExecuting &&
      !executingRef.current &&
      !lastExecutionError; // Don't retry if there was an error

    if (shouldExecute) {
      executeFullDowngrade().catch((e) => {
        captureException(e);
      });
    }
  }, [
    signature.isExecutionRequired,
    execution.isExecuting,
    lastExecutionError, // Include error in dependencies
  ]);

  return {
    ...signature,
    ...execution,
    executeFullDowngrade,
    is7702DowngradeComplete: signature.isCompleted && !!execution.jobId,
  };
};
