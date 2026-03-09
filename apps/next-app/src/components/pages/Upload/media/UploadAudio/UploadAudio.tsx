// Components
import AudioDropzone from "./AudioDropzone";
import AddTracksButton from "./AddTracksButton";
import DraggableArea from "./DraggableArea";
import { DraggableTrackItem } from "./DraggableTrackItem";
import { CustomError } from "@/components/CustomError";

// Hooks
import { useEffect, useMemo, useState } from "react";
import { useEditTracks } from "@/hooks/useEditTracks";
import { type FieldErrors, useFormContext, useWatch } from "react-hook-form";

// Types
import type { TrackErrorCodes } from "@/hooks/useJobsProgress";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { ReleaseView } from "@/types/release";
import type { UploadProgress } from "@/utils/uploadQueue";
import type { generateCompositeSplitArgs } from "@/utils/splits";

// Utils
import { UploadQueue } from "@/utils/uploadQueue";

interface UploadAudioProps {
  creatorName: string;
  isLabel: boolean;
  editingTrackUuid: string;
  uploadedTracksUuids: string[];
  disabled: boolean;
  setReleaseView: React.Dispatch<React.SetStateAction<ReleaseView>>;
  setEditingTrackUuid: React.Dispatch<React.SetStateAction<string>>;
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
  setFailedUploads: React.Dispatch<React.SetStateAction<TrackErrorCodes>>;
  setReleaseCompositeArgs?: React.Dispatch<
    React.SetStateAction<ReturnType<typeof generateCompositeSplitArgs>>
  >;
}

const MAX_UPLOAD_CONCURRENCY = 1;

export const UploadAudio = ({
  creatorName,
  isLabel,
  editingTrackUuid,
  uploadedTracksUuids,
  disabled,
  setReleaseView,
  setEditingTrackUuid,
  setUploadProgress,
  setFailedUploads,
  setReleaseCompositeArgs,
}: UploadAudioProps) => {
  const { control, formState } = useFormContext<UploadFormValues>();
  const { errors: formErrors, isSubmitted } = formState;

  // Default to concurrency of 1
  const [uploadQueue, _setUploadQueue] = useState(
    new UploadQueue(MAX_UPLOAD_CONCURRENCY),
  );

  const tracks = useWatch({ name: "tracks", control });
  const releaseTitle = useWatch({ name: "releaseTitle", control });
  const releaseArtists = useWatch({ name: "releaseArtists", control });

  const trackErrors = useMemo(
    () => (formErrors?.tracks || []) as FieldErrors[],
    [formErrors?.tracks],
  );

  const collaboratorError =
    trackErrors.length && trackErrors?.some((t) => t?.collaborators);

  const { error, setError, hasError, moveTrack, removeTrack, editTrack } =
    useEditTracks({
      setEditingTrackUuid,
      setReleaseView,
      setReleaseCompositeArgs,
    });

  useEffect(() => {
    let errorMessage = "";
    if (isSubmitted && trackErrors?.length !== 0) {
      const noTracks = tracks.length === 0;
      errorMessage = collaboratorError
        ? "Invalid collaborator settings"
        : noTracks
          ? "At least one track is required"
          : "Some tracks are missing required details";
    }
    setError(errorMessage);
  }, [isSubmitted, trackErrors, collaboratorError, tracks.length, setError]);

  useEffect(() => {
    if (releaseTitle && tracks.length === 1) {
      tracks[0].title = releaseTitle;
    }
  }, [releaseTitle, tracks]);

  // tracks are considered "uploaded" once their job has completed (appearing in
  // uploadedTrackUuids) or they already contain an arweave tx. id.
  const tracksUploaded = tracks.reduce(
    (acc, track) => {
      acc[track.uuid] =
        track.arweaveTxIdLosslessAudio !== undefined ||
        uploadedTracksUuids.includes(track.uuid);
      return acc;
    },
    {} as Record<string, boolean>,
  );

  return (
    <div className="flex flex-col">
      {!tracks.length ? (
        <AddTracksButton
          uploadQueue={uploadQueue}
          disabled={disabled}
          setUploadProgress={setUploadProgress}
          setFailedUploads={setFailedUploads}
          setError={setError}
        />
      ) : (
        <DraggableArea>
          <div className="mb-[20px] flex flex-col gap-2">
            {tracks.map((track, index) => (
              <DraggableTrackItem
                key={track.uuid}
                index={index}
                uuid={track.uuid}
                tracks={tracks}
                releaseArtists={releaseArtists}
                editingTrackUuid={editingTrackUuid}
                order={index + 1}
                title={track.title}
                creatorName={creatorName}
                isLabel={isLabel}
                isSingleTrack={tracks.length === 1}
                isUploaded={tracksUploaded[track.uuid]}
                removeTrack={removeTrack}
                editTrack={editTrack}
                moveTrack={moveTrack}
                hasError={hasError(index)}
                disabled={disabled}
              />
            ))}
          </div>
        </DraggableArea>
      )}
      {!tracks.length ? (
        <AudioDropzone
          uploadQueue={uploadQueue}
          disabled={disabled}
          setError={setError}
          setUploadProgress={setUploadProgress}
          setFailedUploads={setFailedUploads}
        />
      ) : (
        <AddTracksButton
          uploadQueue={uploadQueue}
          disabled={disabled}
          setUploadProgress={setUploadProgress}
          setFailedUploads={setFailedUploads}
          setError={setError}
        />
      )}
      {error && <CustomError error={error} className="mt-4" />}
    </div>
  );
};
