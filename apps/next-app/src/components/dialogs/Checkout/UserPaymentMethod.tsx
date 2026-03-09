// Components
import { MaskedCardDetails } from "./MaskedCardDetails";
import { UsdcDetails } from "./UsdcDetails";

// Hooks
import { useCheckout } from "@/store/CheckoutContext";

// Responsible for displaying masked card info or a USDC option
export const UserPaymentMethod = () => {
  const { userPaymentMethod } = useCheckout();

  if (!userPaymentMethod) return null;
  if (userPaymentMethod.default_payment_method === "USDC")
    return <UsdcDetails />;
  return <MaskedCardDetails />;
};
