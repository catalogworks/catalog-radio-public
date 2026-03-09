"use client";

// Hooks
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { useEffect, useState, useRef } from "react";
import { useAccount } from "wagmi";

// Utils
import { setContext, captureException } from "@sentry/nextjs";

// Constants
import { CONNECT_WALLET_ERROR, EXITED_AUTH_FLOW } from "@/constants/errors";

export const usePrivyLogin = (
  setUserIsLoading?: (isLoading: boolean) => void,
) => {
  const [loginError, setLoginError] = useState<string | null>(null);

  const { address: wagmiAddress, status } = useAccount();
  const { wallets } = useWallets();

  const {
    ready,
    authenticated,
    user: privyUser,
    login,
    logout,
    getAccessToken,
  } = usePrivy();

  const isEmbeddedWallet =
    !!privyUser?.wallet?.address &&
    privyUser?.wallet.walletClientType === "privy" &&
    privyUser?.wallet.connectorType === "embedded";

  const externalWalletAccountSwitched =
    wagmiAddress &&
    !!wallets.length &&
    wallets[0].address !== wagmiAddress &&
    !isEmbeddedWallet;

  const isUsingWalletConnect = !!wallets.find(
    (wallet) => wallet.connectorType === "wallet_connect_v2",
  );

  const hasAttemptedReconnect = useRef<boolean>(
    status === "connecting" || status === "reconnecting",
  );
  // Excludes specific errors from loginError that occur when user cancels login or close the modal
  const errorDuringLogin =
    loginError &&
    !loginError.includes(EXITED_AUTH_FLOW) &&
    !loginError.includes(CONNECT_WALLET_ERROR);

  // Only consider user disconnected from external wallet if they actually have a non-embedded wallet linked
  const hasExternalWalletLinked = privyUser?.linkedAccounts?.some(
    (account) => account.type === "wallet" && account.walletClientType !== "privy"
  );

  const isDisconnectedFromExternalWallet =
    status === "disconnected" &&
    hasAttemptedReconnect.current &&
    ready &&
    !isEmbeddedWallet &&
    !wagmiAddress &&
    authenticated &&
    hasExternalWalletLinked;

  useEffect(() => {
    if (ready && !privyUser) {
      setUserIsLoading?.(false);
    }
  }, [ready, privyUser, setUserIsLoading]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: only trigger when errorDuringLogin or loginError changes
  useEffect(() => {
    if (errorDuringLogin && loginError) {
      setContext("Privy login details", {
        ready,
        authenticated,
        status, // wagmi status
      });
      captureException(loginError);
    }
  }, [errorDuringLogin, loginError]);

  useEffect(() => {
    if (status === "connecting" || status === "reconnecting") {
      /**
       * For external wallets:
       * "disconnected" case - account.status starts w disconnected -> connecting / reconnecting -> disconnected
       * "connected" case    - account.status starts w disconnected -> connecting / reconnecting -> connected
       */
      hasAttemptedReconnect.current = true;
    }
  }, [status]);

  useEffect(() => {
    if (isDisconnectedFromExternalWallet && privyUser?.wallet) {
      logout();
    }
  }, [isDisconnectedFromExternalWallet, privyUser, logout]);

  // Detect account switching from external wallet and logout
  useEffect(() => {
    if (
      externalWalletAccountSwitched &&
      authenticated &&
      !isUsingWalletConnect
    ) {
      logout();
    }
  }, [
    externalWalletAccountSwitched,
    authenticated,
    isUsingWalletConnect,
    logout,
  ]);

  const hasSwitchedWallets =
    !!privyUser &&
    !!privyUser.wallet &&  // Only check if user actually has a wallet linked
    !!wallets &&
    !isEmbeddedWallet &&
    wallets.length > 1 &&
    privyUser.wallet?.connectorType !== wallets[0].connectorType;

  // Detect wallet switching and logout
  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    if (hasSwitchedWallets) {
      logout();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasSwitchedWallets]);

  return {
    ready,
    authenticated,
    privyUser,
    wallets,
    isEmbeddedWallet,
    errorDuringLogin,
    login,
    logout,
    getAccessToken,
    setLoginError,
  };
};
