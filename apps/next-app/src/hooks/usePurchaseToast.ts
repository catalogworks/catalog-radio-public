// Hooks
import { useEffect, useRef } from "react";

// Utils
import { toast } from "sonner";

// Types
import type { PlayableRecord } from "@/types/selectors";
import { RELEASE_TYPE } from "@/constants/release";

interface UsePurchaseToastProps {
  isBuying: boolean;
  checkoutData: PlayableRecord | null;
}

const { EP, ALBUM, COMPILATION } = RELEASE_TYPE;

const getReleasetTypeText = (releaseType?: RELEASE_TYPE) =>
  releaseType === EP
    ? "EP"
    : releaseType === ALBUM
      ? "album"
      : releaseType === COMPILATION
        ? "compilation"
        : "single";

export const usePurchaseToast = ({
  isBuying,
  checkoutData,
}: UsePurchaseToastProps) => {
  const toastIdRef = useRef<string | number | null>(null);

  // Effect to manage the purchase toast lifecycle
  useEffect(() => {
    if (isBuying && !toastIdRef.current) {
      // Dismiss any existing toast if it exists
      if (toastIdRef.current) toast.dismiss(toastIdRef.current);

      const releaseType = getReleasetTypeText(
        checkoutData?.release?.type as RELEASE_TYPE,
      );

      // Create a new loading toast and store its ID
      const text = checkoutData?.track
        ? "Buying this track"
        : `Buying this ${releaseType}`;

      toastIdRef.current = toast.loading(text);
    }
  }, [isBuying, checkoutData]);

  // dismisses the toast with a success message
  const dismissOnSuccess = () => {
    if (toastIdRef.current) {
      toast.success("Your purchase was successful", { id: toastIdRef.current });
      // Clean up refs after dismissal
      toastIdRef.current = null;
    }
  };

  // dismisses the toast with an error message
  const dismissOnError = (errorMessage: string) => {
    if (toastIdRef.current) {
      toast.error(errorMessage, { id: toastIdRef.current });
      // Clean up refs after dismissal
      toastIdRef.current = null;
    }
  };

  // dismisses the toast
  const dismiss = () => {
    if (toastIdRef.current) {
      toast.dismiss(toastIdRef.current);
      // Clean up refs after dismissal
      toastIdRef.current = null;
    }
  };

  // Return the dismiss functions for the component to use
  return { dismissOnSuccess, dismissOnError, dismiss };
};
