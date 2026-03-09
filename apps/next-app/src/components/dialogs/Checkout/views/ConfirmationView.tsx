// Components
import { CredenzaBody, CredenzaFooter } from "@/components/ui/Credenza";
import { Checkbox } from "@/components/ui/Checkbox";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { CustomError } from "@/components/CustomError";
import { PurchaseDetails } from "../PurchaseDetails";
import { UserPaymentMethod } from "../UserPaymentMethod";

// Hooks
import {
  useSwitchChain,
  useAccount,
  usePublicClient,
  useWalletClient,
} from "wagmi";
import { useWallets } from "@privy-io/react-auth";
import { usePlayer } from "@/store/MusicPlayerContext";
import { useCheckout } from "@/store/CheckoutContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePageName } from "@/hooks/usePageName";
import { useUser } from "@/store/UserContext";
import { usePurchaseToast } from "@/hooks/usePurchaseToast";
import { useEffect, useMemo, useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

// Actions
import {
  purchaseReleaseWithUsdc,
  purchaseTrackWithUsdc,
} from "@/actions/purchases";
import { captureOrder, createPayPalOrder } from "@/actions/paypal";
import { emailSubscribeToUser } from "@/actions/emailSubscription";
import { savePaymentMethod } from "@/actions/saveCard";

// Utils
import { getUserEmailSubscriptionsQueryOptions } from "@/utils/queries/users";
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { logAndStoreInRedis } from "@/utils/logAndStoreInRedis";
import { setContext, captureException } from "@sentry/nextjs";
import { trackClientEvent } from "@/utils/events/client";
import { getChainForEnv, getChainIdForEnv } from "@/utils/chains";
import { detectRejectedTx } from "@/utils/misc";
import { cn } from "@/utils/tailwind";
import { createWalletClient, custom } from "viem";

// Constants
import {
  CHECKOUT_SUCCESSFUL,
  EMAIL_SUBSCRIPTION_CLICKED,
  PAYMENT_METHOD,
} from "@/constants/mixpanel";
import { RELEASE_TYPE } from "@/constants/release";
import { CheckoutView } from "@/constants/forms/checkout";

// Types
import type { CheckoutData } from "@/types/selectors";
import type { PlayableTrackHasura } from "@/types/selectors";

const { SelectPaymentMethod, Confirmation, Success } = CheckoutView;

const targetChainId = getChainIdForEnv();

export const ConfirmationView = () => {
  const isDesktop = useMediaQuery();

  const { chainId } = useAccount();
  const { switchChain } = useSwitchChain();
  const publicClient = usePublicClient();
  const { data: wagmiWalletClient } = useWalletClient();
  const { wallets } = useWallets();
  const page = usePageName();
  const { checkoutData } = usePlayer();

  // Create wallet client from Privy wallets as fallback when wagmi's useWalletClient returns undefined
  // This can happen with certain external wallets (like Rainbow) on production builds
  const getWalletClient = useCallback(async () => {
    if (wagmiWalletClient) return wagmiWalletClient;

    const activeWallet = wallets[0];
    if (!activeWallet) return undefined;

    try {
      const provider = await activeWallet.getEthereumProvider();
      return createWalletClient({
        account: activeWallet.address as `0x${string}`,
        chain: getChainForEnv(),
        transport: custom(provider),
      });
    } catch (e) {
      console.error("Failed to create wallet client from Privy wallet:", e);
      return undefined;
    }
  }, [wagmiWalletClient, wallets]);

  const {
    user,
    jwt,
    refreshUser,
    storePurchasedReleaseInRedis,
    storePurchasedTrackInRedis,
    isEmbeddedWallet,
  } = useUser();

  const {
    price,
    priceInfo,
    inputtedPrice,
    ethBalance,
    usdcBalance,
    isUsdcPayment,
    userPaymentMethod,
    requestId,
    orderId,
    isBuying,
    error,
    setIsBuying,
    setError,
    setView,
    setUserPaymentMethod,
  } = useCheckout();

  const { dismiss, dismissOnSuccess, dismissOnError } = usePurchaseToast({
    isBuying,
    checkoutData,
  });

  const { creator, collaborators } = flattenPlayableRecord(
    checkoutData as CheckoutData,
  );

  const { data: subscriptionData, isLoading: isLoadingSubscriptions } =
    useQuery(getUserEmailSubscriptionsQueryOptions(user?.id, jwt));
  const queryClient = useQueryClient();

  const isUserSubscribedToEmail = useMemo(() => {
    if (!subscriptionData || !creator?.id) return false;
    return subscriptionData.some((sub) => sub.subscribing?.id === creator.id);
  }, [subscriptionData, creator?.id]);

  const [wantsEmailSubscription, setWantsEmailSubscription] = useState(false);

  const handleEmailSubscriptionChange = (checked: boolean) => {
    setWantsEmailSubscription(checked);
  };

  // Dismiss any purchase-related toasts upon leaving the Confirmation View
  useEffect(() => () => dismiss(), [dismiss]);

  if (!checkoutData || !priceInfo) return null;

  const { gasFeeEth } = priceInfo;

  const loadingBalances = ethBalance === null || usdcBalance === null;
  const notEnoughEth =
    inputtedPrice &&
    !loadingBalances &&
    (!ethBalance || ethBalance < gasFeeEth);
  const notEnoughUsdc =
    (!loadingBalances && !usdcBalance) ||
    (inputtedPrice && usdcBalance && usdcBalance < inputtedPrice);
  const insufficientFunds = isUsdcPayment && (notEnoughEth || notEnoughUsdc);
  const insufficientFundsError = `You don't have enough ${notEnoughUsdc ? "USDC" : "ETH"} to complete this purchase`;

  const buyIsDisabled = isBuying || insufficientFunds || !user;

  const handleBuy = async () => {
    if (buyIsDisabled) return;
    setIsBuying(true);
    setError(undefined);
    setContext("user", { user });
    setContext("checkoutData", {
      ...checkoutData,
      inputtedPrice,
      isUsdcPayment,
      orderId,
      view: Confirmation,
    });

    // Handle email subscription if the state has changed
    if (wantsEmailSubscription !== isUserSubscribedToEmail && user) {
      try {
        if (wantsEmailSubscription) {
          await emailSubscribeToUser(user.id, creator.id, jwt);
          trackClientEvent(EMAIL_SUBSCRIPTION_CLICKED, {
            creator,
            user,
            page,
          });

          queryClient.invalidateQueries({
            queryKey: ["get-user-email-subscriptions", user.id, jwt],
          });
        }
      } catch (emailError) {
        captureException(emailError);
      }
    }

    let paypalOrderId = orderId;
    if (userPaymentMethod?.paypal_vault_id) {
      // user intends to use vaulted (stored) card as payment
      try {
        // automatically kick off paypal order creation to obtain an orderId
        paypalOrderId = await createPayPalOrder(
          checkoutData,
          inputtedPrice,
          user.id,
          setError,
          true,
          requestId,
          checkoutData.referrerId,
          userPaymentMethod, // contains the vaultId / customerId
        );
      } catch (e) {
        setError("There was a problem fulfulling your order");
        captureException(e);
        dismissOnError("There was a problem fulfilling your order");
        return setIsBuying(false);
      }
    }

    // Determine checkout logic based on payment method
    if (!isUsdcPayment) {
      // PayPal
      if (!paypalOrderId) {
        setError("Order ID not found");
        captureException("Order ID not found");
        dismissOnError("There was a problem fulfilling your order");
        return setIsBuying(false);
      }

      try {
        let paymentMethod: "Credit/Debit Card" | "Apple Pay" | "PayPal" =
          "Credit/Debit Card";
        const paymentSource = await captureOrder(paypalOrderId, requestId);

        if (paymentSource.card?.attributes?.vault) {
          // extract vaultId and customerId from the response
          const vaultId = paymentSource.card.attributes.vault.id;
          const customerId = paymentSource.card.attributes.vault.customer.id;
          savePaymentMethod(
            {
              vaultId,
              customerId,
              paymentMethod: "Credit/debit Card",
              userId: user.id,
            },
            jwt,
          );
          setUserPaymentMethod({
            default_payment_method: "Credit/debit Card",
            paypal_customer_id: customerId,
            paypal_vault_id: vaultId,
          });
        } else if (paymentSource.apple_pay || paymentSource.paypal) {
          savePaymentMethod(
            {
              paymentMethod: paymentSource.apple_pay ? "Apple Pay" : "PayPal",
              userId: user.id,
            },
            jwt,
          );
          paymentMethod = paymentSource.apple_pay ? "Apple Pay" : "PayPal";
        }

        logAndStoreInRedis(
          paypalOrderId,
          checkoutData,
          inputtedPrice || null,
          paymentSource,
          storePurchasedTrackInRedis,
          storePurchasedReleaseInRedis,
          user?.id,
          jwt,
          paymentMethod,
        );

        trackClientEvent(CHECKOUT_SUCCESSFUL, {
          ...checkoutData,
          creator,
          collaborators,
          paymentMethod: PAYMENT_METHOD.CARD,
          price,
          inputtedPrice,
          page,
        });
        dismissOnSuccess();
        setView(Success);
      } catch (e) {
        const error = e as Error;
        captureException(error);
        setError(
          "There was a problem completing your order. Please try again.",
        );
        dismissOnError(
          "There was a problem completing your order. Please try again.",
        );
      } finally {
        setIsBuying(false);
      }
    } else {
      // USDC payment
      try {
        const walletClient = await getWalletClient();
        if (!walletClient || !publicClient) {
          throw new Error("We're having trouble detecting your wallet");
        }

        const { track, release } = checkoutData;
        const referrerId = checkoutData.referrerId ?? undefined;

        const commonArgs = {
          walletClient,
          publicClient,
          buyer: user.id,
          cost: inputtedPrice ?? 0,
          isEmbeddedWallet,
          referrerId,
        };

        if (chainId !== targetChainId) {
          switchChain({ chainId: targetChainId });
        }

        if (track || release?.type === RELEASE_TYPE.SINGLE) {
          await purchaseTrackWithUsdc({
            track: (track ?? release?.tracks[0].track) as PlayableTrackHasura,
            ...commonArgs,
            jwt,
          });
        } else if (release) {
          await purchaseReleaseWithUsdc({ release, jwt, ...commonArgs });
        }

        savePaymentMethod({ paymentMethod: "USDC", userId: user.id }, jwt);
        setUserPaymentMethod({ default_payment_method: "USDC" });

        refreshUser();
        trackClientEvent(CHECKOUT_SUCCESSFUL, {
          ...checkoutData,
          creator,
          collaborators,
          paymentMethod: PAYMENT_METHOD.USDC,
          price,
          inputtedPrice,
          page,
        });
        setView(Success);
        dismissOnSuccess();
      } catch (e) {
        const error = e as Error;

        if (!detectRejectedTx(error)) {
          setContext("WalletData", {
            ethBalance,
            usdcBalance,
            gasFeeEth,
            isUsdcPayment,
          });
          captureException(error);
          setError("Something went wrong, please refresh and try again");
          dismissOnError("Something went wrong, please refresh and try again");
          console.error(error);
        } else {
          dismissOnError("Transaction rejected");
        }
      } finally {
        setIsBuying(false);
      }
    }
  };

  const handleBackButtonClick = () => {
    setError(undefined);
    setView(SelectPaymentMethod);
    setUserPaymentMethod(undefined);
  };

  return (
    <>
      <CredenzaBody
        className={cn("flex flex-col gap-4", isDesktop && "max-w-100 w-full")}
      >
        <PurchaseDetails />
        {insufficientFunds && <CustomError error={insufficientFundsError} />}
        {error && (
          <CustomError
            error={error}
            className={cn(isDesktop && "max-w-[325px]")}
          />
        )}
        {userPaymentMethod && <UserPaymentMethod />}

        {!isLoadingSubscriptions && !isUserSubscribedToEmail && (
          <div className="inline-flex items-center justify-start gap-2">
            <Checkbox
              checked={wantsEmailSubscription}
              onCheckedChange={handleEmailSubscriptionChange}
            />
            <Text variant="textSmall">
              Add me to the mailing list for {creator.name}
            </Text>
          </div>
        )}
      </CredenzaBody>
      <CredenzaFooter className="flex flex-row">
        <Button
          onClick={handleBackButtonClick}
          disabled={isBuying}
          variant="secondary"
        >
          Go back
        </Button>
        <Button onClick={handleBuy} disabled={!!buyIsDisabled}>
          {isBuying ? "Buying..." : "Buy"}
        </Button>
      </CredenzaFooter>
    </>
  );
};
