// Components
import { FormControl, FormField, FormItem } from "@/components/ui/Form";
import { ArtworkDropzoneText } from "./ArtworkDropzoneText";
import { ArtworkPreview } from "./ArtworkPreview";

// Hooks
import { useController, useFormContext, useWatch } from "react-hook-form";
import { useState, useRef, useEffect } from "react";
import { usePageName } from "@/hooks/usePageName";

// Constants
import {
  SUPPORTED_IMAGE_FORMATS_STRING,
  type UploadFormValues,
} from "@/constants/forms/upload/upload";
import { MAX_FILE_SIZE_ARWTWORK_IN_BYTES } from "@/constants/forms/minMax";
import { RELEASE_EDIT_PAGE } from "@/constants/mixpanel";
import { ARTWORK_UUID } from "@/constants/errors";

// Utils
import {
  uploadArtwork,
  validateAspectRatio,
  validateImageSize,
} from "@/utils/uploadArtwork";
import { isSupportedImageFormat } from "@/utils/upload";
import { getArweaveUri } from "@/utils/links";

// Types
import type { TrackErrorCodes } from "@/hooks/useJobsProgress";

interface ArtworkDropzoneProps {
  disabled: boolean;
  setArtworkUploadProgress: React.Dispatch<React.SetStateAction<number>>;
  setFailedUploads: React.Dispatch<React.SetStateAction<TrackErrorCodes>>;
}

export const ArtworkDropzone = ({
  disabled,
  setArtworkUploadProgress,
  setFailedUploads,
}: ArtworkDropzoneProps) => {
  const page = usePageName();
  const isEditing = page === RELEASE_EDIT_PAGE;

  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { control, clearErrors } = useFormContext<UploadFormValues>();
  const { field: artworkField } = useController({
    name: "releaseArtwork",
    control,
  });

  const artworkJobId = useWatch({ name: "releaseArtwork", control });

  useEffect(() => {
    if (artworkJobId === null) {
      resetImagePreview();
    }
  }, [artworkJobId]);

  // when editing, this field will contain an arweave URI
  const initialImage =
    isEditing && artworkField.value?.startsWith("ar://")
      ? getArweaveUri(artworkField.value)
      : null;

  const [imagePreview, setImagePreview] = useState<string | null>(initialImage);

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    processFile(event.dataTransfer.files[0]);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    processFile(event.target.files?.[0]);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const resetImagePreview = () => {
    setImagePreview(null);
    artworkField.onChange(undefined);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const processFile = (file: File | undefined) => {
    if (!file) return;

    const isFileTypeSupported = isSupportedImageFormat(file.type);
    const isFileSizeValid = file.size <= MAX_FILE_SIZE_ARWTWORK_IN_BYTES;

    if (!isFileTypeSupported) {
      setError("File type not supported");
      resetImagePreview();
      return;
    }

    if (!isFileSizeValid) {
      setError("File is too large");
      resetImagePreview();
      return;
    }

    setError("");
    clearErrors("releaseArtwork");
    loadAndPreviewImage(file);
  };

  const loadAndPreviewImage = (file: File) => {
    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const { width, height } = img;
        const validSize = validateImageSize(width, height);
        const validAspectRatio = validateAspectRatio(width, height);

        if (!validAspectRatio) {
          setError(
            `Image must be square-like. \nCurrent dimensions: ${width} x ${height}px.`,
          );
          resetImagePreview();
          return;
        }

        if (!validSize.validMaxSize || !validSize.validMinSize) {
          setError(
            `Image dimensions too ${validSize.validMaxSize ? "small" : "large"} \nCurrent dimensions: ${width} x ${height} px`,
          );
          resetImagePreview();
          return;
        }

        setImagePreview(reader.result as string);
        setArtworkUploadProgress(0);
        setFailedUploads((prev) => {
          const failedUploads = { ...prev };
          delete failedUploads[ARTWORK_UUID];
          return failedUploads;
        });

        const jwt = localStorage.getItem("hasuraJwt") as string;

        uploadArtwork(file, jwt, setArtworkUploadProgress)
          .then((jobId) => artworkField.onChange(jobId))
          .catch((error) => {
            setArtworkUploadProgress(0);
            resetImagePreview();
            setFailedUploads((prev) => ({
              ...prev,
              [ARTWORK_UUID]: "REST_API_DOWN",
            }));
          });
      };
      img.src = reader.result as string;
    };

    reader.onerror = () => {
      setError("Failed to read file");
    };

    reader.readAsDataURL(file);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: <explanation>
    <div
      className={`relative flex justify-center items-center w-full h-[442px] transition-color transition-duration-[150ms] ${
        imagePreview ? "bg-transparent" : "bg-secondary"
      } rounded-xl  border border-border/50 hover:border-border ${
        disabled ? "cursor-not-allowed" : "cursor-pointer"
      }`}
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <FormField
        control={control}
        name="releaseArtwork"
        render={() => {
          return (
            <FormItem>
              <FormControl>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={SUPPORTED_IMAGE_FORMATS_STRING}
                  disabled={disabled}
                  onChange={handleImageChange}
                  className="absolute hidden h-full w-full cursor-pointer"
                />
              </FormControl>
            </FormItem>
          );
        }}
      />
      {imagePreview ? (
        <ArtworkPreview
          disabled={disabled}
          imagePreview={imagePreview}
          resetImagePreview={resetImagePreview}
        />
      ) : (
        <ArtworkDropzoneText error={error} />
      )}
    </div>
  );
};
