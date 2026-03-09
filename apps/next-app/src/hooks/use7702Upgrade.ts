// Constants
import { IS_PROD_ENV } from "@/constants/env";
import { base, baseSepolia } from "viem/chains";
import { coinbaseSmartWalletV1Implementation } from "@catalogworks/cdk-viem/paymaster";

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

interface Authorization7702State {
  signature: null | Returned7702Signature;
  isLoading: boolean;
  error: Error | null;
  isCompleted: boolean;
  lastAttempt: number | null;
  isAlreadyUpgraded: boolean;
  checkingUpgradeStatus: boolean;
  executionJobId: string | null;
}

export type Returned7702Signature = Awaited<
  ReturnType<ReturnType<typeof useSign7702Authorization>["signAuthorization"]>
>;

const STORAGE_KEY_PREFIX = "7702_authorization";
const RETRY_DELAY = 5000; // 5 seconds
const MAX_RETRIES = 3;

/**
 * This hook manages the 7702 upgrade signature process for embedded wallets.
 * It handles signature generation, upgrade status checking, and local storage persistence.
 */
const use7702UpgradeSignature = () => {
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
        isAlreadyUpgraded: false,
        checkingUpgradeStatus: false,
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
            isAlreadyUpgraded: false, // Will be checked separately
            checkingUpgradeStatus: false,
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
      isAlreadyUpgraded: false,
      checkingUpgradeStatus: false,
      executionJobId: null,
    };
  });

  // Check if wallet is already upgraded (has code deployed)
  const checkUpgradeStatus = useCallback(async () => {
    if (!userId || !client || !isEmbeddedWallet) {
      return;
    }

    setState((prev) => ({ ...prev, checkingUpgradeStatus: true }));

    try {
      const code = await getCode(client, { address: userId });
      const isUpgraded = code !== undefined && code !== "0x";

      console.log(`Wallet ${userId} upgrade status:`, {
        hasCode: !!code && code !== "0x",
        code: `${code?.slice(0, 10)}...`,
        isUpgraded,
      });

      setState((prev) => ({
        ...prev,
        isAlreadyUpgraded: isUpgraded,
        checkingUpgradeStatus: false,
      }));
    } catch (error) {
      console.error("Failed to check wallet upgrade status:", error);
      setState((prev) => ({
        ...prev,
        checkingUpgradeStatus: false,
        isAlreadyUpgraded: false, // Default to false on error to allow retry
      }));
    }
  }, [userId, client, isEmbeddedWallet]);

  // Check upgrade status when address or chain changes
  useEffect(() => {
    if (ready && userId && client && isEmbeddedWallet) {
      checkUpgradeStatus();
    }
  }, [userId, client, isEmbeddedWallet, checkUpgradeStatus, ready]);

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
    if (state.isAlreadyUpgraded) {
      return false;
    }

    // If still checking upgrade status, defer decision
    if (state.checkingUpgradeStatus) {
      return false;
    }

    // Check capabilities as secondary indicator
    if (availableCapabilities?.[chain.id]) {
      console.log("Available capabilities:", availableCapabilities[chain.id]);
      if (availableCapabilities?.[chain.id].paymasterService?.supported) {
        console.log("paymaster service is already supported");
        return false; // Already upgraded if paymaster service is supported
      }
    }

    const required = isEmbeddedWallet && !state.isCompleted;
    return required;
  }, [
    isEmbeddedWallet,
    state.isCompleted,
    state.isAlreadyUpgraded,
    state.checkingUpgradeStatus,
    availableCapabilities,
    chain.id,
    ready,
  ]);

  const isExecutionRequired = useMemo(() => {
    if (!ready || !isEmbeddedWallet) return false;
    if (state.isAlreadyUpgraded) return false;
    if (state.checkingUpgradeStatus) return false;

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
    state.isAlreadyUpgraded,
    state.checkingUpgradeStatus,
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

  const sign7702Upgrade =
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
        const signature = await signAuthorization({
          contractAddress: coinbaseSmartWalletV1Implementation,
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
        console.error("Error signing 7702 upgrade authorization:", error);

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
        sign7702Upgrade().catch(() => {
          // Error already handled in sign7702Upgrade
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
    sign7702Upgrade,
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
          isAlreadyUpgraded: false,
          checkingUpgradeStatus: false,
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
      isAlreadyUpgraded: false,
      checkingUpgradeStatus: false,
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
    isAlreadyUpgraded: state.isAlreadyUpgraded,
    checkingUpgradeStatus: state.checkingUpgradeStatus,
    executionJobId: state.executionJobId,

    // Computed values
    isSignatureRequired,
    isExecutionRequired,
    isEmbeddedWallet,
    ready,
    canRetry: shouldRetry && retryCountRef.current < MAX_RETRIES,
    retryCount: retryCountRef.current,

    // Actions
    sign7702Upgrade,
    retry,
    clearAuthorization,
    checkUpgradeStatus,
    setExecutionJobId,
  };
};

/**
 * This hook handles the execution of the 7702 transaction job
 * It manages the execution state, error handling, and job ID tracking.
 */
const use7702Execution = () => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionError, setExecutionError] = useState<Error | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);

  const execute7702Upgrade = useCallback(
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
    execute7702Upgrade,
  };
};

/**
 * This hook orchestrates the 7702 upgrade process by combining the signature generation and execution hooks.
 * It provides a single interface to check if the upgrade is required, generate the signature, and execute the upgrade.
 * Upgrades are only automated/executed for embedded wallets.
 * @returns Combined hook for 7702 upgrade signature and execution
 */
export const use7702Upgrade = () => {
  const signature = use7702UpgradeSignature();
  const execution = use7702Execution();

  const { jwt, userId } = useUser();

  const executingRef = useRef(false);
  const [lastExecutionError, setLastExecutionError] = useState<Error | null>(
    null,
  );
  const [_lastExecutionAttempt, setLastExecutionAttempt] = useState<
    number | null
  >(null);

  const executeFullUpgrade = useCallback(async () => {
    if (!jwt || !userId) {
      console.warn("JWT or userId not available for 7702 upgrade");
      return null;
    }
    if (!signature.signature) {
      console.warn("No signature available or upgrade not required");
      return null;
    }

    if (executingRef.current) {
      console.warn("Already executing 7702 upgrade, skipping duplicate call");
      return null;
    }

    executingRef.current = true;

    setLastExecutionError(null);
    setLastExecutionAttempt(Date.now());

    try {
      const jobId = await execution.execute7702Upgrade(
        signature.signature,
        jwt,
        userId,
        signature.signature.chainId,
      );

      signature.setExecutionJobId(jobId);
      setLastExecutionError(null);
      return jobId;
    } catch (error) {
      console.error("Error executing full 7702 upgrade:", error);
      setLastExecutionError(error as Error);
      throw error;
    } finally {
      executingRef.current = false;
    }
  }, [
    signature.signature,
    execution.execute7702Upgrade,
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
      executeFullUpgrade().catch((e) => {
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
    executeFullUpgrade,
    is7702UpgradeComplete: signature.isCompleted && !!execution.jobId,
  };
};
