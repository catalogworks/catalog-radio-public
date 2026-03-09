// Components
import {
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
} from "@/components/ui/Credenza";
import { PayPalScriptProvider, FUNDING } from "@paypal/react-paypal-js";
import { PriceInputView } from "./views/PriceInputView";
import { SelectPaymentMethodView } from "./views/SelectPaymentMethodView";
import { CardInputView } from "./views/CardInputView";
import { ConfirmationView } from "./views/ConfirmationView";
import { SuccessView } from "./views/SuccessView";

// Hooks
import { useCheckout } from "@/store/CheckoutContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useEffect, useRef } from "react";
import { useUser } from "@/store/UserContext";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { setContext, captureException } from "@sentry/nextjs";
import { cn } from "@/utils/tailwind";

// Types
import type { CheckoutData } from "@/types/selectors";

// Constants
import { CheckoutView } from "@/constants/forms/checkout";
import { RELEASE_TYPE } from "@/constants/release";
const { EP, ALBUM, SINGLE } = RELEASE_TYPE;
const { PriceInput, SelectPaymentMethod, CardInput, Confirmation, Success } =
  CheckoutView;

export type CheckoutFlowProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  checkoutData: CheckoutData;
};

const getTitle = (step: CheckoutView, type: string) => {
  switch (step) {
    case PriceInput:
      return `Buy this ${type}`;
    case SelectPaymentMethod:
      return "Select payment method";
    case CardInput:
      return "Pay with debit or credit";
    case Confirmation:
      return "All set?";
    case Success:
      return "Thank you!";
  }
};

const getViewWidth = (view: CheckoutView, isDesktop: boolean) => {
  if (!isDesktop) return "w-full";

  switch (view) {
    case CheckoutView.Success:
      return "w-auto min-w-[375px]"; // Expandable for success message
    case CheckoutView.PriceInput:
      return "w-[375px]"; // Fixed width for price input form
    case CheckoutView.CardInput:
      return "w-[375px]"; // Fixed width for card input form
    case CheckoutView.SelectPaymentMethod:
      return "w-[375px]"; // Fixed width for payment method selection
    case CheckoutView.Confirmation:
      return "w-auto min-w-[375px]"; // Expandable for confirmation view
  }
};

export const CheckoutContent = (props: CheckoutFlowProps) => {
  const { isOpen } = props;
  const { user, jwt } = useUser();
  const { checkoutData } = props;
  const {
    view,
    dataClientToken,
    loadPaymentMethod,
    setDataClientToken,
    reset,
  } = useCheckout();

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset dialog when the dialog closes
  useEffect(
    () => () => {
      if (!isOpen) reset();
    },
    [isOpen],
  );

  const initialPaymentMethodLoad = useRef(false);

  useEffect(() => {
    if (!initialPaymentMethodLoad.current && user?.id && jwt) {
      initialPaymentMethodLoad.current = true;
      loadPaymentMethod();
    }
  }, [user, jwt, loadPaymentMethod]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: fetch/set PayPal client token on mount
  useEffect(() => {
    fetch("/api/paypalClientToken", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => res.json())
      .then(({ clientToken }) => setDataClientToken(clientToken))
      .catch((error) => {
        setContext("checkoutData", checkoutData);
        captureException(error);
        console.error(error);
      });
  }, []);

  const isDesktop = useMediaQuery();

  const renderView = () => {
    switch (view) {
      case PriceInput:
        if (!checkoutData) {
          return <></>;
        }
        return <PriceInputView {...props} />;
      case SelectPaymentMethod:
        return <SelectPaymentMethodView />;
      case CardInput:
        return <CardInputView />;
      case Confirmation:
        return <ConfirmationView />;
      case Success:
        if (!checkoutData) {
          return <></>;
        }
        return <SuccessView checkoutData={checkoutData} />;
    }
  };

  if (!checkoutData) {
    return <></>;
  }

  const { releaseType } = flattenPlayableRecord(checkoutData);
  const type = checkoutData?.track
    ? "track"
    : releaseType === EP
      ? "EP"
      : releaseType === ALBUM
        ? "album"
        : releaseType === SINGLE
          ? "single"
          : "compilation";

  return (
    <CredenzaContent
      className={cn(
        getViewWidth(view, isDesktop),
        "transition-[width] duration-300 ease-in-out",
        view === Confirmation && "overflow-visible", // allows <ConfirmationView> tooltips to overflow the dialog
      )}
    >
      {/* this div prevents <PriceInputView> from overflowing the dialog */}
      <div className={cn("space-y-4", view === PriceInput && "overflow-auto")}>
        <CredenzaHeader>
          <CredenzaTitle
            className={cn(view === Success && "max-w-none text-center")} // allow title to expand in success view
          >
            {getTitle(view, type)}
          </CredenzaTitle>
        </CredenzaHeader>
        <PayPalScriptProvider
          options={{
            clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID as string,
            dataClientToken,
            components:
              "buttons,funding-eligibility,card-fields,payment-fields,marks",
            currency: "USD",
            intent: "capture",
            enableFunding: [
              FUNDING.APPLEPAY,
              FUNDING.PAYPAL,
              FUNDING.CREDIT,
              FUNDING.CARD,
            ],
            disableFunding: "paylater",
          }}
        >
          {renderView()}
        </PayPalScriptProvider>
      </div>
    </CredenzaContent>
  );
};
