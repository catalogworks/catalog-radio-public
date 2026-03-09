// Components
import { CredenzaBody, CredenzaFooter } from "@/components/ui/Credenza";
import { PayPalButtons } from "@paypal/react-paypal-js";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { VaultedCard } from "@/components/Cards/VaultedCard";
import { CustomError } from "@/components/CustomError";
import { USDC } from "@/components/icons/logos/USDC";

// Hooks
import { useTokenBalances } from "@/hooks/useTokenBalances";
import { usePlayer } from "@/store/MusicPlayerContext";
import { useCheckout } from "@/store/CheckoutContext";
import { useUser } from "@/store/UserContext";
import { useState } from "react";

// Actions
import { captureOrder, createPayPalOrder } from "@/actions/paypal";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { setContext, captureException } from "@sentry/nextjs";
import { trackClientEvent } from "@/utils/events/client";
import { getPaymentMethod } from "@/utils/paypal";
import { logAndStoreInRedis } from "@/utils/logAndStoreInRedis";

// Constants
import { CHECKOUT_SUCCESSFUL } from "@/constants/mixpanel";
import { CheckoutView } from "@/constants/forms/checkout";
const { PriceInput, SelectPaymentMethod, CardInput, Confirmation, Success } =
  CheckoutView;

// Types
import type { Address } from "viem";
import { usePageName } from "@/hooks/usePageName";

type BasePaymentMethodButtonProps = {
  onClick: () => void;
  children: React.ReactNode;
};

const BasePaymentMethodButton = ({
  onClick,
  children,
}: BasePaymentMethodButtonProps) => (
  <Button
    onClick={onClick}
    variant="secondary"
    className="flex h-14 items-center gap-2 pr-3 text-lg hover:scale-100 active:scale-100"
  >
    {children}
  </Button>
);

export const SelectPaymentMethodView = () => {
  const [isLoading, setIsLoading] = useState(false);
  const {
    dataClientToken,
    orderId,
    inputtedPrice,
    error,
    requestId,
    userPaymentMethod,
    paypalVaultResponse,
    savePreferredCard,
    storedUserPaymentMethod,
    setView,
    setError,
    setOrderId,
    setIsUsdcPayment,
    setUserPaymentMethod,
  } = useCheckout();
  const { checkoutData } = usePlayer();
  const {
    jwt,
    userId,
    isEmbeddedWallet,
    storePurchasedReleaseInRedis,
    storePurchasedTrackInRedis,
  } = useUser();

  const page = usePageName();

  const { ethBalance, usdcBalance } = useTokenBalances();
  const showUsdcButton = !isEmbeddedWallet || (!!ethBalance && !!usdcBalance);
  const showPayPalButtons =
    dataClientToken && window.paypal && window.paypal.Buttons;

  const handleUsdcButtonClick = () => {
    setIsUsdcPayment(true);
    setView(Confirmation);
  };

  const createOrder = async () => {
    if (!checkoutData) {
      throw new Error("Checkout data is missing");
    }
    const orderId = await createPayPalOrder(
      checkoutData,
      inputtedPrice,
      userId as Address,
      setError,
      savePreferredCard,
      requestId,
      checkoutData.referrerId,
      userPaymentMethod,
      setIsLoading,
    );
    return orderId;
  };

  // @ts-ignore
  const onError = (error) => {
    if (error.message !== "Detected popup close") {
      setContext("checkoutData", {
        ...checkoutData,
        inputtedPrice,
        orderId,
        view: SelectPaymentMethod,
      });
      captureException(error);
      setError("We were unable to process your payment. Please try again.");
      console.error(error);
    }
  };

  const onApprove = async ({ orderID }: { orderID: string }) => {
    if (!checkoutData) {
      // TODO - handle error where checkout data is missing
      return;
    }
    setOrderId(orderID);
    try {
      const paymentSource = await captureOrder(orderID, requestId);
      const paymentMethod = getPaymentMethod(paymentSource);

      logAndStoreInRedis(
        orderID,
        checkoutData,
        inputtedPrice || null,
        paymentSource,
        storePurchasedTrackInRedis,
        storePurchasedReleaseInRedis,
        userId as Address,
        jwt,
        "PayPal",
      );

      const { price, creator, collaborators } =
        flattenPlayableRecord(checkoutData);

      trackClientEvent(CHECKOUT_SUCCESSFUL, {
        ...checkoutData,
        creator,
        collaborators,
        paymentMethod,
        price,
        inputtedPrice,
        page,
      });
      setView(Success);
    } catch (e) {
      onError(e);
    }
  };

  return (
    <>
      <CredenzaBody className="flex flex-col gap-3">
        {paypalVaultResponse && (
          <BasePaymentMethodButton
            onClick={() => {
              setUserPaymentMethod(storedUserPaymentMethod);
              setView(Confirmation);
            }}
          >
            <VaultedCard card={paypalVaultResponse} className="border-none" />
          </BasePaymentMethodButton>
        )}
        <BasePaymentMethodButton onClick={() => setView(CardInput)}>
          <Image
            src="/assets/icons/misc/card.svg"
            alt="Credit/debit card"
            width={24}
            height={24}
          />
          Debit or credit card
        </BasePaymentMethodButton>
        {showUsdcButton && (
          <BasePaymentMethodButton onClick={handleUsdcButtonClick}>
            <USDC color="var(--palette-foreground)" />
            USDC
          </BasePaymentMethodButton>
        )}
        {showPayPalButtons && (
          <PayPalButtons
            createOrder={createOrder}
            onApprove={onApprove}
            onError={onError}
            style={{
              layout: "horizontal",
              tagline: false,
              borderRadius: 8,
              height: 55,
              color: "silver",
            }}
          />
        )}
        {error && <CustomError error={error} className="mt-6 justify-start" />}
      </CredenzaBody>
      <CredenzaFooter>
        <Button
          onClick={() => setView(PriceInput)}
          disabled={isLoading}
          variant="secondary"
          type="button"
        >
          Go back
        </Button>
      </CredenzaFooter>
    </>
  );
};
