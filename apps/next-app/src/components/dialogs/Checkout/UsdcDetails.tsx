// Components
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { CheckoutView } from "@/constants/forms/checkout";
import { USDC } from "@/components/icons/logos/USDC";

// Hooks
import { useCheckout } from "@/store/CheckoutContext";
import { useCallback } from "react";

export const UsdcDetails = () => {
  const { setView, setUserPaymentMethod } = useCheckout();

  const changePaymentMethod = useCallback(() => {
    setUserPaymentMethod(undefined);
    setView(CheckoutView.SelectPaymentMethod);
  }, [setUserPaymentMethod, setView]);

  return (
    <div className="flex gap-3 rounded-lg border border-[var(--palette-border)] p-4">
      <USDC color="var(--palette-foreground)" />
      <Text className="flex-1">USDC</Text>
      <Button
        variant="textSecondary"
        onClick={changePaymentMethod}
        className="my-auto"
      >
        Change
      </Button>
    </div>
  );
};
