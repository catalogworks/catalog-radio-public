// Actions
import {
  deleteReleaseAndReleaseTracks,
  updateReleaseVisibility,
} from "@/actions/releases";
import { clearCacheAndRedirectForRelease } from "@/actions/cache";
import { deployCRContractIfNeeded } from "@/actions/contracts";
import { removeJobsOnPublish } from "@/actions/jobs";
import { uploadRelease } from "@/actions/upload";

// Constants
import { RELEASE_VISIBILITY } from "@/constants/release";
import { RELEASE_EDIT_PAGE } from "@/constants/mixpanel";

// Hooks
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSwitchChain, useAccount, useWalletClient } from "wagmi";
import { useSigningFunction } from "./useSigningFunction";
import { useWaitForJobData } from "./useWaitForJobData";
import { useUser } from "@/store/UserContext";
import { usePageName } from "./usePageName";
import { useUploadReleaseProgress } from "./useUploadReleaseProgress";

// Utils
import {
  clearSignatureAndRecollect,
  collectSignaturesWithRetry,
} from "@/utils/signatures/collectSignatures";
import { getChainIdForEnv } from "@/utils/chains";
import { waitUntilPageIsActive } from "@/utils/pageVisibility";
import { notifyDiscordUpload } from "@/actions/notifyDiscord";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { AllocatedRelease } from "@/types/collaborators";
import type { UploadReleaseJobData } from "@/types/jobs";
import type { Address, WalletClient } from "viem";
import type { UseFormSetValue } from "react-hook-form";

interface UseSignaturesProps {
  idOrHandle: string;
  jobId?: string;
  values?: UploadFormValues;
  isLabel: boolean;
  originalFormValues: UploadFormValues;
  setIsSubmitting: React.Dispatch<React.SetStateAction<boolean>>;
  setUploadReleaseJobId: React.Dispatch<
    React.SetStateAction<string | undefined>
  >;
  originalReleaseData: AllocatedRelease | undefined;
  artistName: string;
  isSubmitting: boolean;
  releaseVisibility: RELEASE_VISIBILITY;
  isDraft?: boolean;
  setValue: UseFormSetValue<UploadFormValues>;
}
/**
 * Hook for generating and storing signatures, using the /uploadRelease job-data
 */
export const useUploadSignatures = ({
  idOrHandle,
  isSubmitting,
  jobId,
  artistName,
  isLabel,
  originalReleaseData,
  values,
  originalFormValues,
  setIsSubmitting,
  setUploadReleaseJobId,
  releaseVisibility,
  isDraft,
  setValue,
}: UseSignaturesProps) => {
  const page = usePageName();
  const isPageReleaseEditPage = useMemo(
    () => page === RELEASE_EDIT_PAGE,
    [page],
  );
  const [isEditing, setIsEditing] = useState(!isDraft && isPageReleaseEditPage);

  const { jobData, progress, error } = useWaitForJobData<UploadReleaseJobData>({
    jobId,
    jobType: isEditing ? "EditRelease" : "UploadRelease",
  });

  const { switchChain } = useSwitchChain();

  const attemptedSign = useRef<boolean>(false);

  const [successfullySigned, setSuccesfullySigned] = useState(false);

  const { data } = useWalletClient();

  const wallet = data as WalletClient;

  const { chainId } = useAccount();
  const { userId: address, jwt, session } = useUser();

  const { isEmbeddedWallet, signingFunction } = useSigningFunction();

  const { dismissWithError, dismissWithSuccess } = useUploadReleaseProgress({
    jobId,
    error,
    releaseVisibility,
    isSubmitting,
  });

  useEffect(() => {
    if (!jobId) {
      // jobId has been cleared, we are either rolling back or returning to edit again
      // we must allow signing again (once there's new job data)
      attemptedSign.current = false;
    }
  }, [jobId]);

  /**
   * Reverts changes for an upload (deleting associated data from the db)
   * */
  const revertUpload = useCallback(
    async (releaseId: string, jwt: string) => {
      await deleteReleaseAndReleaseTracks(releaseId, jwt);
      setIsSubmitting(false);
      setUploadReleaseJobId(undefined);
    },
    [setUploadReleaseJobId, setIsSubmitting],
  );

  /**
   * Reverts changes for an edit (reverting db data to previous version)
   * */
  const revertChanges = useCallback(
    async (values: UploadFormValues, artistId: Address, jwt: string) => {
      // to revert, we send a "editRelease" request with the original form
      setUploadReleaseJobId(undefined);

      // TODO - does passing a null releaseCompositeArgs mess up our reverting?
      await uploadRelease(values, isLabel, artistId, null, jwt);

      // clear remaining state so they can try again
      setIsSubmitting(false);
    },
    [isLabel, setIsSubmitting, setUploadReleaseJobId],
  );

  const revert = useCallback(
    async (artistId: Address, jwt: string) => {
      if (isEditing) {
        await revertChanges(originalFormValues, artistId, jwt);
      } else if (jobData?.releaseId) {
        await revertUpload(jobData.releaseId, jwt);
      } else {
        setIsSubmitting(false);
        setUploadReleaseJobId(undefined);
      }
    },
    [
      jobData,
      isEditing,
      originalFormValues,
      revertUpload,
      revertChanges,
      setIsSubmitting,
      setUploadReleaseJobId,
    ],
  );

  // this hook detects whether an error occurs an reverts the publishing state
  useEffect(() => {
    if (error && address) {
      revert(address, jwt).then(() => {
        dismissWithError("Failed to save your release. Please try again.");
      });
    }
  }, [error, address, jwt, revert]);

  const generateAndStoreSignatures = useCallback(
    async (address: Address) => {
      if (!jobData) {
        throw new Error("uploadRelease job has not completed yet");
      }

      if (!values) {
        throw new Error("form values not available");
      }

      if (!session) {
        throw new Error("no wallet address to sign");
      }

      // for injected wallets, signature collection fails unless page is active
      if (!isEmbeddedWallet) await waitUntilPageIsActive();

      const { success, error } = await collectSignaturesWithRetry(
        wallet,
        jobData,
        address,
        artistName,
        jwt,
        isEditing,
        signingFunction,
        isEmbeddedWallet,
        originalReleaseData,
        values,
      );

      if (!success) {
        /**
        - we've failed to collect signatures
        - the release exists in our db as a private release at this point
        - we want users to be able to:
          A. keep editing the release and try again (in this session)
          B. leave the page and edit it later.
      */

        // switch to "edit mode" (in case they aren't already editing a release)
        setIsEditing(true);

        // Propagate the new release id to the outer form (so that we can edit it)
        if (jobData?.releaseId) {
          setValue("releaseId", jobData?.releaseId);
        }

        // Cancel the "publishing..." toast / clear the job data
        setIsSubmitting(false);

        // note: this causes attemptedSign.current = false in an above useEffect
        setUploadReleaseJobId(undefined);

        dismissWithError(
          error || "Failed to collect signatures, please try publishing again.",
        );
        return;
      }

      setSuccesfullySigned(true);

      await removeJobsOnPublish(jobId as string, values, isEditing, jwt);

      if (jobData?.shortURL) {
        clearCacheAndRedirectForRelease(
          idOrHandle,
          jobData?.shortURL,
          values.releaseVisibility === RELEASE_VISIBILITY.PRIVATE,
          originalReleaseData?.short_url,
          jobId,
          isEditing,
          originalReleaseData,
        );
      }

      // release is temporarily PRIVATE
      // only after we've successfully stored signatures do we update the release visibility
      await updateReleaseVisibility(
        jobData.releaseId,
        jobData.releaseVisibility,
        jwt,
      );

      dismissWithSuccess();

      if (
        originalFormValues?.releaseVisibility === RELEASE_VISIBILITY.PRIVATE
      ) {
        // we are publishing after being "private", so notify discord
        notifyDiscordUpload(jobData, jobData.releaseVisibility, session);
      }

      return true;
    },
    [
      jobId,
      session,
      jwt,
      jobData,
      artistName,
      values,
      originalReleaseData,
      isEditing,
      idOrHandle,
      originalFormValues,
      revert,
      wallet,
      isEmbeddedWallet,
      signingFunction,
    ],
  );

  const handleSignatures = useCallback(
    async (jobData: UploadReleaseJobData, address: Address) => {
      if (jobData && !attemptedSign.current && switchChain) {
        attemptedSign.current = true;

        if (!address) {
          dismissWithError("Failed to collect signatures");
          return;
        }

        try {
          // we must be on the correct chain, for signing to work
          if (jobData.releaseVisibility === RELEASE_VISIBILITY.PRIVATE) {
            // we don't save signatures for this specific release, when saved as private.

            if (isEditing) {
              // we must clear all signatures and potentially recollect signatures for releases that come after this one
              await clearSignatureAndRecollect(jobData, jwt);
            }

            await removeJobsOnPublish(undefined, values, isEditing, jwt);

            if (jobData?.shortURL) {
              dismissWithSuccess();
              clearCacheAndRedirectForRelease(
                idOrHandle,
                jobData?.shortURL,
                values?.releaseVisibility === RELEASE_VISIBILITY.PRIVATE,
                originalReleaseData?.short_url,
                jobId,
                isEditing,
              );
            }

            // we deploy the CRC even on private, so that their releases show up in the dashboard
            deployCRContractIfNeeded(address, jwt);
          } else if (isEmbeddedWallet) {
            // embedded wallets don't need to switch chains
            generateAndStoreSignatures(address);
          } else {
            if (chainId === getChainIdForEnv()) {
              generateAndStoreSignatures(address);
            } else {
              // we are on the wrong chain, so we switch and then collect signatures
              switchChain(
                { chainId: getChainIdForEnv() },
                {
                  onError: () => {
                    revert(address, jwt).then(() => {
                      dismissWithError("Failed to switch to correct chain");
                    });
                  },
                  onSuccess: () => generateAndStoreSignatures(address),
                },
              );
            }
          }
        } catch (error) {
          dismissWithError("Something went wrong while collecting signatures");
        }
      }
    },
    [
      jwt,
      chainId,
      idOrHandle,
      values,
      isEditing,
      isEmbeddedWallet,
      jobId,
      originalReleaseData,
      switchChain,
      wallet,
      generateAndStoreSignatures,
      revert,
    ],
  );

  useEffect(() => {
    if (jobData && jobId) {
      if (address) {
        handleSignatures(jobData, address);
      } else {
        // address is not ready yet
        // it's likely that the login state got out of wack
        dismissWithError(
          "Please try logging in again and going to your dashboard to finish publishing your release",
        );
      }
    }
  }, [jobId, jobData, address, handleSignatures]);

  return {
    jobData,
    generateAndStoreSignatures,
    uploadReleaseProgress: progress,
    isReadyForSignature: !!jobData,
    successfullySigned,
    dismissWithError,
    dismissWithSuccess,
  };
};
