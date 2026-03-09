// Components
import { UploadStatusMessage } from "../../UploadStatusMessage";
import ProgressBar from "./ProgressBar";

// Constants
import { ARTWORK_UUID } from "@/constants/errors";

// Hooks
import { type TrackErrorCodes, useJobsProgress } from "@/hooks/useJobsProgress";
import { useController, useFormContext, useWatch } from "react-hook-form";
import { useState, useEffect, useCallback } from "react";
import { useEditTracks } from "@/hooks/useEditTracks";

// Utils
import { generateErrorText } from "@/utils/errors";
import { toast } from "sonner";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { UploadProgress } from "@/utils/uploadQueue";
import type { ReleaseView } from "@/types/release";

interface ProgressDisplayProps {
  artworkUploadProgress: number;
  uploadProgress: UploadProgress;
  failedUploads: TrackErrorCodes;
  isUploadingMedia: boolean;
  setIsUploadingMedia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditingTrackUuid: React.Dispatch<React.SetStateAction<string>>;
  setReleaseView: React.Dispatch<React.SetStateAction<ReleaseView>>;
  setFailedUploads: React.Dispatch<React.SetStateAction<TrackErrorCodes>>;
  setUploadedTracksUuids: React.Dispatch<React.SetStateAction<string[]>>;
}

export const ProgressDisplay = ({
  artworkUploadProgress,
  uploadProgress,
  failedUploads,
  isUploadingMedia,
  setIsUploadingMedia,
  setEditingTrackUuid,
  setReleaseView,
  setFailedUploads,
  setUploadedTracksUuids,
}: ProgressDisplayProps) => {
  const { removeTrack } = useEditTracks({
    setReleaseView,
    setEditingTrackUuid,
  });

  const [displayedUploadingTracksNum, setDisplayedUploadingTracksNum] =
    useState(0);

  const [uploadsToDelete, setUploadsToDelete] = useState<TrackErrorCodes>({});

  const { control } = useFormContext<UploadFormValues>();

  const tracks = useWatch({ name: "tracks", control });
  const artworkJobId = useWatch({ name: "releaseArtwork", control });

  const { field: artworkField } = useController({
    name: "releaseArtwork",
    control,
  });

  const onArtworkFailure = useCallback(() => {
    artworkField.onChange(null);
  }, [artworkField]);

  // Upload progress
  const {
    totalProgress,
    jobErrorCodes,
    isUploadingAudio,
    isUploadingArtwork,
    uploadingTracksNum,
    uploadedTracksUuids,
  } = useJobsProgress({
    artworkJobId,
    tracks,
    artworkUploadProgress,
    uploadProgress,
    failedUploads,
    setFailedUploads,
    onArtworkFailure,
  });

  useEffect(() => {
    setUploadedTracksUuids(uploadedTracksUuids);
  }, [uploadedTracksUuids, setUploadedTracksUuids]);

  // add tracks with failed jobs to failedUploads
  useEffect(() => {
    setFailedUploads((prev) => ({ ...prev, ...jobErrorCodes }));
  }, [jobErrorCodes, setFailedUploads]);

  useEffect(() => {
    if (isUploadingArtwork || (tracks.length > 0 && isUploadingAudio)) {
      setIsUploadingMedia(true);
      setDisplayedUploadingTracksNum(uploadingTracksNum);
    } else if (totalProgress === 100) {
      const timer = setTimeout(() => {
        setIsUploadingMedia(false);
        setDisplayedUploadingTracksNum(0);
      }, 500); // Delay to allow completion values to be displayed
      return () => clearTimeout(timer);
    }
  }, [
    tracks,
    isUploadingAudio,
    totalProgress,
    uploadingTracksNum,
    isUploadingArtwork,
    setIsUploadingMedia,
  ]);

  useEffect(() => {
    setUploadsToDelete({ ...failedUploads });
  }, [failedUploads]);

  // Remove failed uploads
  useEffect(() => {
    if (Object.keys(uploadsToDelete).length > 0) {
      const currentFailedUploads = { ...uploadsToDelete };
      setUploadsToDelete({});

      for (const uuid in uploadsToDelete) {
        const failedTrack = tracks.find((track) => track.uuid === uuid);
        const title = uuid === ARTWORK_UUID ? "artwork" : failedTrack?.title;
        if (title) {
          const errorCode = currentFailedUploads[uuid];
          toast.error(generateErrorText(title, errorCode), { duration: 5000 });

          if (uuid !== ARTWORK_UUID) removeTrack(uuid);
        }
      }
    }
  }, [uploadsToDelete, removeTrack, tracks]);

  const formattedProgress = Math.round(totalProgress);
  const uploadMessage = `Uploading ${displayedUploadingTracksNum} ${
    displayedUploadingTracksNum > 1 ? "files" : "file"
  } - ${formattedProgress}%`;

  return (
    isUploadingMedia && (
      <>
        <UploadStatusMessage>{uploadMessage}</UploadStatusMessage>
        <ProgressBar totalProgress={totalProgress} />
      </>
    )
  );
};
