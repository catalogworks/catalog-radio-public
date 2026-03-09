// Components
import { Button } from "@/components/ui/Button";
import { VaultedCard } from "@/components/Cards/VaultedCard";
import { CheckoutView } from "@/constants/forms/checkout";

// Hooks
import { useCheckout } from "@/store/CheckoutContext";
import { useCallback } from "react";

export const MaskedCardDetails = () => {
  const { paypalVaultResponse, setView, setUserPaymentMethod } = useCheckout();

  const changePaymentMethod = useCallback(() => {
    setUserPaymentMethod(undefined);
    setView(CheckoutView.SelectPaymentMethod);
  }, [setUserPaymentMethod, setView]);

  return (
    <VaultedCard card={paypalVaultResponse}>
      <Button
        variant="textSecondary"
        onClick={changePaymentMethod}
        className="my-auto"
      >
        Change
      </Button>
    </VaultedCard>
  );
};
