// Components
import { Credenza } from "@/components/ui/Credenza";
import { CheckoutContent } from "./CheckoutContent";

// Hooks
import { useCheckout } from "@/store/CheckoutContext";
import { usePageName } from "@/hooks/usePageName";
import { usePlayer } from "@/store/MusicPlayerContext";

// Constants
import { SIGNUP_PAGE } from "@/constants/mixpanel";

export type CheckoutCredenzaProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export const CheckoutCredenza = (props: CheckoutCredenzaProps) => {
  const { isOpen, onOpenChange } = props;
  const { reset } = useCheckout();
  const page = usePageName();
  const { checkoutData } = usePlayer();
  const isSignupPage = page === SIGNUP_PAGE;

  const onChange = (open: boolean) => {
    if (!open) reset();
    onOpenChange(open);
  };

  if (!checkoutData) {
    return <></>;
  }

  return (
    <Credenza open={isSignupPage ? false : isOpen} onOpenChange={onChange}>
      <CheckoutContent {...props} checkoutData={checkoutData} />
    </Credenza>
  );
};
