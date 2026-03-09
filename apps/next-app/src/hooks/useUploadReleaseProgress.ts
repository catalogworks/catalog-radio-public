// Constants
import { RELEASE_VISIBILITY } from "@/constants/release";

// Hooks
import { useCallback, useEffect, useRef } from "react";

// Utils
import { toast } from "sonner";

interface UseUploadReleaseProgressProps {
  jobId?: string;
  isSubmitting: boolean;
  releaseVisibility: RELEASE_VISIBILITY;
  error?: Error;
}

const getLoadingText = (releaseVisibility: RELEASE_VISIBILITY) =>
  releaseVisibility === RELEASE_VISIBILITY.PUBLIC
    ? "Publishing"
    : releaseVisibility === RELEASE_VISIBILITY.SCHEDULED
      ? "Scheduling"
      : "Saving";

const getSuccessText = (releaseVisibility: RELEASE_VISIBILITY) =>
  releaseVisibility === RELEASE_VISIBILITY.PUBLIC
    ? "published"
    : releaseVisibility === RELEASE_VISIBILITY.SCHEDULED
      ? "scheduled"
      : "saved";

export const useUploadReleaseProgress = ({
  isSubmitting,
  error,
  jobId,
  releaseVisibility,
}: UseUploadReleaseProgressProps) => {
  const loadingToastId = useRef<string | number | null>(null);
  const toastJobId = useRef<string | null>(null);

  // listen for changes in isSubmitting and jobId to trigger the "loading" toast
  useEffect(() => {
    const actionText = getLoadingText(releaseVisibility);
    if (isSubmitting) {
      // Show a new loading toast only if there's no active toast or the jobId has changed,
      // and ensure we don’t show a new toast if there's an error for the same jobId
      if (
        (loadingToastId.current === null || toastJobId.current !== jobId) &&
        (!error || toastJobId.current !== jobId)
      ) {
        if (loadingToastId.current === null) {
          // Show a new loading toast and associate it with the current jobId
          loadingToastId.current = toast.loading(`${actionText} your release`);
          toastJobId.current = jobId || null;
        }
      }
    }
  }, [isSubmitting, error, jobId, releaseVisibility]);

  const dismissWithError = (errorText: string) => {
    if (loadingToastId.current !== null) {
      toast.error(errorText, { id: loadingToastId.current });
      loadingToastId.current = null;
      toastJobId.current = null; // Reset both refs immediately
    } else {
      toast.error(errorText); // Show error toast if no loading toast exists
    }
  };

  const dismissWithSuccess = useCallback(
    (customText?: string) => {
      const successText = getSuccessText(releaseVisibility);
      if (loadingToastId.current !== null) {
        toast.success(
          customText || `Successfully ${successText} your release`,
          {
            id: loadingToastId.current,
          },
        );
      } else {
        toast.success(customText || `Successfully ${successText} your release`);
      }
      loadingToastId.current = null;
      toastJobId.current = null;
    },
    [releaseVisibility],
  );

  return { dismissWithError, dismissWithSuccess };
};
