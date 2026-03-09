// Hooks
import { useState, useRef, useEffect, useMemo } from "react";

// Types
import type { UploadProgress } from "@/utils/uploadQueue";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import { ARTWORK_UUID, type UploadErrorCode } from "@/constants/errors";

// Utils
import { streamJobProgress } from "@/utils/streamJobProgress";
import { interpolate } from "@/utils/interpolate";

interface UseJobsProgressParams {
  artworkUploadProgress: number;
  artworkJobId?: string;
  tracks: UploadFormValues["tracks"];
  uploadProgress: UploadProgress;
  failedUploads: TrackErrorCodes;
  setFailedUploads: React.Dispatch<React.SetStateAction<TrackErrorCodes>>;
  onArtworkFailure: () => void;
}

export type TrackErrorCodes = {
  [uuid: string]: UploadErrorCode;
};

export const useJobsProgress = ({
  artworkUploadProgress,
  artworkJobId,
  tracks,
  uploadProgress,
  failedUploads,
  onArtworkFailure,
  setFailedUploads,
}: UseJobsProgressParams) => {
  const currentlyStreaming = useRef<Set<string>>(new Set());
  const [jobsProgress, setJobsProgress] = useState<UploadProgress>({});
  const [jobErrorCodes, setJobErrorCodes] = useState<TrackErrorCodes>({});

  const [artworkJobProgress, setArtworkJobProgress] = useState(0);
  const [hasUploadedArtwork, setHasUploadedArtwork] = useState(false);

  // stream artwork job progress
  useEffect(() => {
    if (!artworkJobId || artworkJobId.startsWith("ar://")) return;

    setArtworkJobProgress(0);
    setJobErrorCodes((prev) => {
      const newErrorCodes = { ...prev };
      delete newErrorCodes[ARTWORK_UUID];
      return newErrorCodes;
    });

    artworkFailure.current = false;

    streamJobProgress(artworkJobId, "UploadArtwork")
      .onProgress((progress) => setArtworkJobProgress(progress))
      .onError((errorCode) => {
        onArtworkFailure();
        setJobErrorCodes((prev) => ({
          ...prev,
          [ARTWORK_UUID]: errorCode,
        }));
      })
      .start();
  }, [artworkJobId]);

  const artworkFailure = useRef(false);

  // track artwork upload starting and error-states
  useEffect(() => {
    if (jobErrorCodes[ARTWORK_UUID] || failedUploads[ARTWORK_UUID]) {
      // we've detected an error while uploading artwork -- so we stop tracking
      setHasUploadedArtwork(false);
      setArtworkJobProgress(0);
    } else if (artworkUploadProgress > 0 && !hasUploadedArtwork) {
      // we've detected a "new' artwork upload -- begin tracking
      setHasUploadedArtwork(true);
      setArtworkJobProgress(0);
    }
  }, [artworkUploadProgress, hasUploadedArtwork, jobErrorCodes, failedUploads]);

  // stream track audio job progresses
  useEffect(() => {
    for (const { jobId, uuid } of tracks) {
      if (jobId && !currentlyStreaming.current.has(uuid)) {
        currentlyStreaming.current.add(uuid);
        streamJobProgress(jobId, "UploadAudio")
          .onProgress((progress) =>
            setJobsProgress((prev) => ({ ...prev, [uuid]: progress })),
          )
          .onError((errorCode) => {
            // map the error-code to the track uuid
            setJobErrorCodes((prev) => ({
              ...prev,
              [uuid]: errorCode,
            }));
          })
          .start();
      }
    }
  }, [tracks]);

  return useMemo(() => {
    const tracksWithoutErrors = tracks.filter(
      (x) => !x.arweaveTxIdLosslessAudio && !jobErrorCodes[x.uuid],
    );

    // Calculate the number of tracks that are currently being uploaded
    const tracksCurrentlyUploading = tracksWithoutErrors.filter(({ uuid }) => {
      const trackUploadProgress = uploadProgress[uuid] || 0;
      const trackJobProgress = jobsProgress[uuid] || 0;
      return trackUploadProgress < 100 || trackJobProgress < 100;
    }).length;

    // calculate total progress as average of each individual progress
    let { accumulated, completed, completedUuids } = tracksWithoutErrors.reduce(
      (acc, { uuid }) => {
        const trackUploadProgress = uploadProgress[uuid] || 0;
        const trackJobProgress = jobsProgress[uuid] || 0;

        if (trackJobProgress === 100 && trackUploadProgress === 100) {
          // track how many have completed and their uuids
          acc.completed++;
          acc.completedUuids.push(uuid);
        }
        acc.accumulated += interpolate(
          trackUploadProgress,
          trackJobProgress,
          0.5,
        );

        return acc;
      },
      { accumulated: 0, completed: 0, completedUuids: [] as string[] },
    );

    const interpolatedArtworkProgress = interpolate(
      artworkUploadProgress,
      artworkJobProgress,
      0.5,
    );

    if (hasUploadedArtwork) {
      accumulated += interpolatedArtworkProgress;
    }

    const isUploadingArtwork =
      hasUploadedArtwork && interpolatedArtworkProgress < 100;

    // account for artwork as an additional "file"
    let numFilesCurrentlyUploading = tracksWithoutErrors.length;
    if (hasUploadedArtwork) {
      numFilesCurrentlyUploading++;
    }

    // compute accumulated sum as "total progress"
    let totalProgress =
      numFilesCurrentlyUploading === 0
        ? 100
        : accumulated / numFilesCurrentlyUploading;

    let isUploadingAudio =
      completed === tracksWithoutErrors.length ? false : tracks.length > 0;

    // track which # file we're currently on
    let uploadingTracksNum = tracksCurrentlyUploading;
    if (isUploadingArtwork) {
      uploadingTracksNum++;
    }

    if (
      tracksWithoutErrors.length === 0 &&
      Object.keys(jobErrorCodes).length > 0 &&
      tracks.length > 0
    ) {
      // every file has errored, so "finish" the upload
      totalProgress = 100;
      isUploadingAudio = false;
    }

    if (tracks.length === 0 && isUploadingAudio && !hasUploadedArtwork) {
      // if the user has deleted every file mid-download
      totalProgress = 100;
      isUploadingAudio = false;
    }

    return {
      totalProgress,
      tracksCompleted: completed,
      uploadingTracksNum,
      jobErrorCodes,
      isUploadingAudio,
      isUploadingArtwork,
      uploadedTracksUuids: completedUuids,
    };
  }, [
    tracks,
    uploadProgress,
    jobsProgress,
    jobErrorCodes,
    artworkJobProgress,
    artworkUploadProgress,
    hasUploadedArtwork,
  ]);
};
