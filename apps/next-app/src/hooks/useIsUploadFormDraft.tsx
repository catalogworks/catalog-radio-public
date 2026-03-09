// Hooks
import { useFormContext, useWatch } from "react-hook-form";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";

/**
 * Hook that determines whether the upload form is filled out (i.e. it'll result in a draft when saved as private)
 */
export const useIsUploadFormDraft = ({
  isUploadingMedia,
}: { isUploadingMedia: boolean }) => {
  const { control } = useFormContext<UploadFormValues>();

  const watched = useWatch({
    control,
    name: [
      "releaseTitle",
      "tracks",
      "releaseArtwork",
      "releasePrice",
      "releaseTags",
    ],
  });

  const [releaseTitle, tracks, releaseArtwork, releasePrice, releaseTags] =
    watched;

  const containsPrice = !tracks
    ? false
    : tracks.length === 1
      ? !!releasePrice
      : tracks.every((t) => !!t.price);

  const isDraft =
    !releaseTitle ||
    !tracks?.length ||
    !releaseArtwork ||
    !containsPrice ||
    !releaseTags?.length ||
    isUploadingMedia;

  return {
    isDraft,
  };
};
