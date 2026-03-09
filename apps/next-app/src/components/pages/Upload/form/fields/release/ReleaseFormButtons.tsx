// Actions
import { savePreview } from "@/actions/savePreview";

// Components
import { Button } from "@/components/ui/Button";

// Hooks
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

// Constants
import { RELEASE_VISIBILITY } from "@/constants/release";

// Utils
import { constructShortUrl } from "@/utils/strings";
import { formatFormValues } from "@/utils/forms";
import { toast } from "sonner";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { Releases } from "@/gql/types/__generated__/hasura/graphql";
import { useUser } from "@/store/UserContext";
import type { Address } from "viem";

type ReleaseFormButtonsProps = {
  isSubmitting: boolean;
  isUploadingMedia: boolean;
  isLabel: boolean;
  creatorHandle: string;
  creatorName: string;
};

export const ReleaseFormButtons = ({
  isSubmitting,
  isUploadingMedia,
  isLabel,
  creatorHandle,
  creatorName,
}: ReleaseFormButtonsProps) => {
  const [loadingPreview, setLoadingPreview] = useState(false);
  const { control } = useFormContext<UploadFormValues>();
  const formValues = useWatch({ control });
  const { user } = useUser();

  const {
    releaseTitle,
    releaseVisibility,
    tracks,
    releaseArtwork,
    releasePrice,
    releaseTags,
  } = formValues;

  const isPreviewDisabled =
    !releaseTitle ||
    !tracks?.length ||
    !releaseArtwork ||
    !releasePrice ||
    !releaseTags?.length ||
    isSubmitting ||
    isUploadingMedia ||
    loadingPreview;

  const isSaveDisabled = isSubmitting || isUploadingMedia || loadingPreview;

  const isReleasePublic = releaseVisibility === RELEASE_VISIBILITY.PUBLIC;
  const isReleaseScheduled = releaseVisibility === RELEASE_VISIBILITY.SCHEDULED;

  const previewRelease = async () => {
    setLoadingPreview(true);
    try {
      const formattedFormValues = await formatFormValues(
        formValues as UploadFormValues,
        creatorName,
        creatorHandle,
        isLabel,
        user?.id as Address,
      );
      if (!formattedFormValues) throw new Error("Error previewing release");

      const shortUrl = constructShortUrl(releaseTitle as string);

      // Save form values to redis
      const { hash } = await savePreview(
        formattedFormValues as Partial<Releases>,
      );
      if (!hash) throw new Error("Error saving preview");

      // Open preview in new tab
      const urlPath = `/${creatorHandle}/preview/${shortUrl}?hash=${hash}`;
      window.open(urlPath, "_blank");
      setLoadingPreview(false);
    } catch (error) {
      console.error(error);
      const errorMessage =
        error instanceof Error ? error.message : "An unexpected error occurred";
      toast.error(errorMessage);
      setLoadingPreview(false);
    }
  };

  const getButtonText = () => {
    switch (true) {
      case isReleasePublic && isSubmitting:
        return "Publishing...";
      case isReleaseScheduled && !isSubmitting:
        return "Schedule";
      case isReleaseScheduled && isSubmitting:
        return "Scheduling...";
      case !isReleasePublic && isSubmitting:
        return "Saving...";
      case isReleasePublic && !isSubmitting:
        return "Publish";
      default:
        return "Save";
    }
  };

  return (
    <div className="-z-10 mt-9 flex w-full justify-between gap-4">
      <Button
        type="button"
        variant="secondary"
        onClick={previewRelease}
        disabled={isPreviewDisabled}
      >
        {loadingPreview ? "Loading..." : "Preview"}
      </Button>
      <Button disabled={isSaveDisabled} type="submit">
        {getButtonText()}
      </Button>
    </div>
  );
};
