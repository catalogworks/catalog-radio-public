"use client";

// Components
import { EditBackgroundImage } from "./Customization/EditBackgroundImage";
import { CustomizationPanel } from "./Customization/CustomizationPanel";
import { BlurredBackground } from "./BlurredBackground";

// Hooks
import { useWaitForJobData } from "@/hooks/useWaitForJobData";
import { useEffect, useRef, useState } from "react";
import { usePalette } from "@/store/PaletteContext";
import { useUser } from "@/store/UserContext";

// Utils
import { validateMinimumImageDimensions } from "@/utils/images";
import { isSupportedHeaderImageFormat } from "@/utils/uploadProfileHeader";
import { uploadReleaseBackground } from "@/utils/uploadReleaseBackground";
import { captureException, setContext } from "@sentry/nextjs";
import { trackClientEvent } from "@/utils/events/client";
import { generateThemePalette } from "@/utils/color";
import { generateUUID } from "@/utils/id";
import { toast } from "sonner";

// Constants
import {
  RELEASE_PAGE,
  CUSTOMIZE_RELEASE_BG_ART_BUTTON_CLICKED,
} from "@/constants/mixpanel";
import { MAX_PROFILE_HEADER_FILE_SIZE_IN_BYTES } from "@/constants/forms/minMax";

// Types
import type { UploadReleaseBackgroundJobData } from "@/types/jobs";
import type { ReleaseTheme } from "@/types/color";
import type { UUID } from "@/types/misc";

type ReleaseBackgroundProps = {
  releaseId: UUID;
  artworkSrc: string;
  theme?: ReleaseTheme;
  showEditButton: boolean;
  onColorPickerActiveChange?: (active: boolean) => void;
};

export const ReleaseBackground = ({
  releaseId,
  artworkSrc,
  theme,
  showEditButton,
  onColorPickerActiveChange,
}: ReleaseBackgroundProps) => {
  const { palette, setPalette } = usePalette();
  const { jwt, userId } = useUser();

  const [isSavingTheme, setIsSavingTheme] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState("");

  // set palette on mount
  // biome-ignore lint/correctness/useExhaustiveDependencies: we don't want to re-run this on every palette update
  useEffect(() => {
    setPalette(
      generateThemePalette(
        theme?.backgroundColor ?? palette.background.DEFAULT,
      ),
    );
  }, [theme?.backgroundColor, setPalette]);

  const { jobData } = useWaitForJobData<UploadReleaseBackgroundJobData>({
    jobId,
    jobType: "UploadReleaseBackground",
  });

  // refresh user and revalidate page on job completion
  useEffect(() => {
    if (jobId && jobData) {
      toast.success("Release background updated");
      setJobId("");
    }
  }, [jobId, jobData]);

  /**
   * Create a blob URL when a file is selected so that it can be previewed
   * immediately. The URL is revoked on every change (or when the component
   * unmounts) to make sure we do not leak memory.
   */
  const imageUri = selectedFile
    ? URL.createObjectURL(new Blob([selectedFile], { type: selectedFile.type }))
    : artworkSrc;

  useEffect(() => {
    // Only attempt to revoke if the current imageUri is a blob URL we created.
    if (!selectedFile) return;

    return () => {
      try {
        URL.revokeObjectURL(imageUri);
      } catch {
        /* no-op: the URL might already be revoked or invalid */
      }
    };
  }, [imageUri, selectedFile]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    trackClientEvent(CUSTOMIZE_RELEASE_BG_ART_BUTTON_CLICKED, {
      page: RELEASE_PAGE,
    });
    fileInputRef.current?.click();
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    processFile(event.target.files?.[0]);
  };

  const resetImagePreview = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const processFile = async (file: File | undefined) => {
    if (!file) return;

    const isFileTypeSupported = isSupportedHeaderImageFormat(file.type);
    const isFileSizeValid = file.size <= MAX_PROFILE_HEADER_FILE_SIZE_IN_BYTES;

    if (!isFileTypeSupported) {
      toast.error("File type not supported");
      resetImagePreview();
      return;
    }

    if (!isFileSizeValid) {
      toast.error("File size should not exceed 10MB");
      resetImagePreview();
      return;
    }

    // check dimensions
    try {
      const isValidDimensions = await validateMinimumImageDimensions(
        file,
        500,
        20,
      );
      if (!isValidDimensions) {
        toast.error("Image must be at least 500 x 20px");
        resetImagePreview();
        return;
      }
      setSelectedFile(file);
      const formData = new FormData();
      formData.append("imageFile", file);
      formData.append("uuid", generateUUID());
      formData.append("releaseId", releaseId);

      uploadReleaseBackground(formData, jwt)
        .then((jobId) => setJobId(jobId))
        .catch((error) => {
          setContext("uploadReleaseBackground", { releaseId, userId });
          captureException(error);
          toast.error("Something went wrong, please try again");
        });
    } catch (_error) {
      toast.error("Error validating image");
      resetImagePreview();
    }
  };

  const handleColorPickerActiveChange = (active: boolean) => {
    onColorPickerActiveChange?.(active);
  };

  if (showEditButton) {
    return (
      <>
        {!isSavingTheme && (
          <EditBackgroundImage
            fileInputRef={fileInputRef}
            handleImageChange={handleImageChange}
            handleClick={handleClick}
          />
        )}
        <CustomizationPanel
          releaseId={releaseId}
          theme={theme}
          isSavingTheme={isSavingTheme}
          setIsSavingTheme={setIsSavingTheme}
          onColorPickerActiveChange={handleColorPickerActiveChange}
        />
        <BlurredBackground src={imageUri} blurAmount={theme?.blurAmount} />
      </>
    );
  }
  return <BlurredBackground src={imageUri} blurAmount={theme?.blurAmount} />;
};
