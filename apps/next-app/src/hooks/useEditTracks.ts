// Hooks
import { useCallback, useState } from "react";
import { useController, useFormContext, useWatch } from "react-hook-form";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import { ReleaseView } from "@/types/release";

// Utils
import type { generateCompositeSplitArgs } from "@/utils/splits";

interface UseEditTracksProps {
  setEditingTrackUuid: React.Dispatch<React.SetStateAction<string>>;
  setReleaseView: React.Dispatch<React.SetStateAction<ReleaseView>>;
  setReleaseCompositeArgs?: React.Dispatch<
    React.SetStateAction<ReturnType<typeof generateCompositeSplitArgs>>
  >;
}

export const useEditTracks = ({
  setEditingTrackUuid,
  setReleaseView,
  setReleaseCompositeArgs,
}: UseEditTracksProps) => {
  const [error, setError] = useState("");
  const {
    control,
    formState: { errors: formErrors },
  } = useFormContext<UploadFormValues>();

  const tracks = useWatch({ name: "tracks", control });
  const { field } = useController({ name: "tracks", control });
  const { field: releaseCollaboratorsField } = useController({
    name: "releaseCollaborators",
    control,
  });

  const hasError = (index: number) => !!formErrors.tracks?.[index];

  const removeTrack = useCallback(
    (uuid: string) => {
      const updatedTracks = tracks.filter((track) => track.uuid !== uuid);
      if (updatedTracks.length === 1 && setReleaseCompositeArgs) {
        // move the existing track collaborators over to the release-wide collaborators
        // TODO - remove the concept of `releaseCollaborators` from the form as its extremely confusing
        const singleTrack = updatedTracks[0];
        const collaborators = singleTrack.collaborators;
        releaseCollaboratorsField.onChange(collaborators);
        setReleaseCompositeArgs(null);
      }
      updatedTracks.length === 0 && setError("");
      updatedTracks.forEach((track, index) => {
        track.order = index + 1;
      });
      field.onChange(updatedTracks);
    },
    [field, tracks, releaseCollaboratorsField],
  );

  const editTrack = (uuid: string) => {
    if (tracks.length === 1) return;
    setEditingTrackUuid(uuid);
    setReleaseView(ReleaseView.TRACK);
  };

  const moveTrack = (dragIndex: number, hoverIndex: number) => {
    const trackBeingDragged = tracks[dragIndex];
    const updatedTracks = [...tracks];
    updatedTracks.splice(dragIndex, 1);
    updatedTracks.splice(hoverIndex, 0, trackBeingDragged);
    updatedTracks.forEach((track, index) => {
      track.order = index + 1;
    });
    field.onChange(updatedTracks);
  };

  return {
    error,
    setError,
    hasError,
    editTrack,
    moveTrack,
    removeTrack,
  };
};
