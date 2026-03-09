// Hooks
import { useController, useFormContext } from "react-hook-form";
import { useCallback } from "react";
import { useUser } from "@/store/UserContext";

// Utils
import {
  constructTrackAudioFiles,
  uploadAudioFiles,
} from "@/utils/uploadQueue";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { UploadProgress } from "@/utils/uploadQueue";
import type { TrackErrorCodes } from "./useJobsProgress";
import type { UploadErrorCode } from "@/constants/errors";
import type { UploadQueue } from "@/utils/uploadQueue";

type UseAudioUploaderProps = {
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
  setFailedUploads: React.Dispatch<React.SetStateAction<TrackErrorCodes>>;
  uploadQueue: UploadQueue;
};

export const useAudioUpload = ({
  setUploadProgress,
  setFailedUploads,
  uploadQueue,
}: UseAudioUploaderProps) => {
  const { userId, jwt } = useUser();
  const { control, getValues } = useFormContext<UploadFormValues>();
  const { field } = useController({ name: "tracks", control });

  const onFileReceivedJob = useCallback(
    (uuid: string, jobId: string) => {
      const updatedTracks = [...getValues("tracks")];

      // store the returned jobIds in the form
      for (const track of updatedTracks) {
        if (track.uuid === uuid) {
          track.jobId = jobId;
        }
      }
      field.onChange(updatedTracks);
    },
    [field, getValues],
  );
  const onFailedUpload = useCallback(
    (uuid: string, errorCode: UploadErrorCode) => {
      setFailedUploads((prev) => ({ ...prev, [uuid]: errorCode }));
    },
    [setFailedUploads],
  );

  const handleAudioFilesUpload = useCallback(
    (newTracks: UploadFormValues["tracks"], newFiles: File[]) => {
      if (userId) {
        const trackAudioFiles = constructTrackAudioFiles(newTracks, newFiles);
        uploadAudioFiles(
          uploadQueue,
          trackAudioFiles,
          jwt,
          userId,
          setUploadProgress,
          onFileReceivedJob,
          onFailedUpload,
        );
      }
    },
    [
      userId,
      jwt,
      onFileReceivedJob,
      setUploadProgress,
      onFailedUpload,
      uploadQueue,
    ],
  );

  return { handleAudioFilesUpload };
};
