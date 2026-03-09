// Components
import {
  usePayPalCardFields,
  PayPalCardFieldsProvider,
  PayPalNumberField,
  PayPalExpiryField,
  PayPalCVVField,
  // PayPalNameField,
} from "@paypal/react-paypal-js";
import { CredenzaBody, CredenzaFooter } from "@/components/ui/Credenza";
import { textVariants } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { CustomError } from "@/components/CustomError";
import { Checkbox } from "@/components/ui/Checkbox";

// Hooks
import { trackClientEvent } from "@/utils/events/client";
import { usePlayer } from "@/store/MusicPlayerContext";
import { useCheckout } from "@/store/CheckoutContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePageName } from "@/hooks/usePageName";
import { useUser } from "@/store/UserContext";
import { usePalette } from "@/store/PaletteContext";
import { useState, useEffect, useRef } from "react";

// Actions
import { createPayPalOrder } from "@/actions/paypal";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { setContext, captureException } from "@sentry/nextjs";
import { cn } from "@/utils/tailwind";

// Constants
import { CHECKOUT_CARD_DETAILS_SUBMITTED } from "@/constants/mixpanel";
import { CheckoutView } from "@/constants/forms/checkout";
import { Label } from "@/components/ui/Label";
const { CardInput, SelectPaymentMethod, Confirmation } = CheckoutView;

// Types
import type { CheckedState } from "@radix-ui/react-checkbox";
import type { Address } from "viem";

export const CardInputView = () => {
  const [isLoading, setIsLoading] = useState(false);
  const {
    savePreferredCard,
    setSavePreferredCard,
    inputtedPrice,
    error,
    setOrderId,
    setError,
    setView,
    requestId,
    userPaymentMethod,
  } = useCheckout();
  const { checkoutData } = usePlayer();
  const { user } = useUser();
  const { palette } = usePalette();

  const isDesktop = useMediaQuery();

  const savePreferredCardRef = useRef<boolean>(savePreferredCard);

  useEffect(() => {
    savePreferredCardRef.current = savePreferredCard;
  }, [savePreferredCard]);

  const createOrder = async (): Promise<string> => {
    if (!checkoutData) {
      // TODO - gracefully handle error here
      throw new Error("Missing checkout data");
    }
    const orderId = await createPayPalOrder(
      checkoutData,
      inputtedPrice,
      user?.id as Address,
      setError,
      savePreferredCardRef.current,
      requestId,
      checkoutData.referrerId,
      userPaymentMethod,
      setIsLoading,
    );
    return orderId;
  };

  const onApprove = async ({ orderID }: { orderID: string }) => {
    setOrderId(orderID);
    setView(Confirmation);
  };

  // @ts-ignore
  const onError = (error) => {
    setContext("CheckoutData", {
      ...checkoutData,
      inputtedPrice,
      view: CardInput,
    });
    captureException(error);
    setError(error.message);
    console.error(error);
  };

  const cardFieldStyles = {
    input: {
      height: "56px",
      borderRadius: "8px",
      background: palette.secondary.DEFAULT,
      color: palette.foreground.DEFAULT,
      fontSize: "16px",
      lineHeight: "1.6",
      border: `1px solid ${palette.border.DEFAULT}`,
      transition: "border-color 0.2s ease-in-out",
    },
    "::placeholder": {
      color: palette.muted.foreground,
    },
    ".invalid": {
      color: palette.foreground.DEFAULT,
      border: `1px solid ${palette.border.DEFAULT}`,
      boxShadow: "none",
    },
    ":focus": {
      border: `1px solid ${palette.ring.DEFAULT}`,
      boxShadow: "none",
    },
    ":focus.invalid": {
      color: palette.destructive.DEFAULT,
      border: `1px solid ${palette.destructive.DEFAULT}`,
      boxShadow: "none",
    },
    iframe: {
      padding: "0px !important",
      margin: "0px !important",
    },
    body: {
      padding: "0px !important",
      margin: "0px !important",
    },
  };

  const numberFieldStyle = {
    "input.card-field-number.display-icon": {
      "padding-left": "calc(1.2rem + 50px) !important",
    },
  };

  useEffect(() => {
    // Clear the error when the component
    setError(undefined); // mounts
    return () => setError(undefined); // unmounts
  }, [setError]);

  return (
    <CredenzaBody>
      <form>
        <PayPalCardFieldsProvider
          options={{ vault: true }}
          createOrder={createOrder}
          onApprove={onApprove}
          onError={onError}
          //@ts-ignore
          style={cardFieldStyles}
        >
          {/* uncomment to test card rejection errors */}
          {/* <PayPalNameField /> */}
          <PayPalNumberField style={numberFieldStyle} />
          <div className="mt-1 grid grid-cols-2 gap-2">
            <PayPalExpiryField />
            <PayPalCVVField />
          </div>
          {error && (
            <CustomError
              error={error}
              className={cn("justify-start", isDesktop && "max-w-[325px]")}
            />
          )}
          <div className="mb-6 mt-2 flex items-start gap-2 space-y-0">
            <Checkbox
              checked={savePreferredCard}
              onCheckedChange={(state: CheckedState) =>
                setSavePreferredCard(state === true)
              }
              className="mt-1"
            />
            <Label
              className={cn(
                textVariants({ variant: "textSmall" }),
                "!font-medium !leading-1.4 pt-[1px]",
              )}
            >
              Save as my preferred card
            </Label>
          </div>
          <CredenzaFooter className={cn(!isDesktop && "flex flex-row px-0")}>
            <Button
              onClick={() => setView(SelectPaymentMethod)}
              disabled={isLoading}
              variant="secondary"
              type="button"
            >
              Go back
            </Button>
            <ContinueButton
              disabled={isLoading}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </CredenzaFooter>
        </PayPalCardFieldsProvider>
      </form>
    </CredenzaBody>
  );
};

const ContinueButton = ({
  disabled,
  isLoading,
  setIsLoading,
}: {
  disabled: boolean;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
}) => {
  const { setError, setIsUsdcPayment } = useCheckout();
  const { cardFieldsForm } = usePayPalCardFields();

  const { checkoutData } = usePlayer();
  const page = usePageName();

  const handleSubmit = async () => {
    setError(undefined);
    setIsLoading(true);
    setIsUsdcPayment(false);

    if (!cardFieldsForm) {
      setIsLoading(false);
      return setError("Paypal hasn't loaded yet");
    }
    const formState = await cardFieldsForm.getState();

    if (!formState.isFormValid) {
      setIsLoading(false);
      return setError("Your card details are invalid");
    }

    if (!checkoutData) {
      // TODO - handle case where checkoutData is missing
      return;
    }

    const { track, release, creator, collaborators } =
      flattenPlayableRecord(checkoutData);

    trackClientEvent(CHECKOUT_CARD_DETAILS_SUBMITTED, {
      track,
      release,
      creator,
      collaborators,
      page,
    });

    cardFieldsForm.submit().catch((error: any) => {
      if (
        ![
          "Window closed for postrobot_method before response",
          "Window closed before response",
        ].includes(error.message)
      ) {
        setContext("CheckoutView", { view: CardInput });
        captureException(error);
        setError(
          "There was an error submitting your payment information. Please try again.",
        );
        setIsLoading(false);
      }
    });
  };

  return (
    <Button
      onClick={handleSubmit}
      disabled={disabled || !cardFieldsForm}
      id="submit"
      type="submit"
    >
      {isLoading ? "Verifying..." : "Continue"}
    </Button>
  );
};
