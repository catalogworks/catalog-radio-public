// Hooks
import { useWaitForJobData } from "./useWaitForJobData";
import { useCallback, useEffect, useRef, useState } from "react";
import { useUser } from "@/store/UserContext";

// Utils
import { isSupportedImageFormat } from "@/utils/upload";
import { revalidateProfilePage } from "@/actions/cache";
import { uploadAvatar } from "@/utils/uploadAvatar";
import { getFilebaseUrl } from "@/utils/links";
import { toast } from "sonner";
import { generateUUID } from "@/utils/id";

// Constants
import {
  MAX_AVATAR_FILE_SIZE,
  MAX_AVATAR_FILE_SIZE_IN_BYTES,
} from "@/constants/forms/minMax";

// Types
import type { Address } from "viem";
import type { UploadProfilePictureJobData } from "@/types/jobs";

export const useImageUpload = ({
  showToasts = true,
  onUploadSuccess,
  processAnyUploads = true,
  onImageSelected,
  invitedUserId,
  useUserProfilePicture = true,
  dropZoneRef,
  skipWaitingForCompletion = false,
  onJobStarted,
}: {
  showToasts?: boolean;
  onUploadSuccess?: (pictureUri?: string) => void;
  onImageSelected?: (imageSrc: string | null) => void;
  processAnyUploads?: boolean;
  invitedUserId?: Address;
  useUserProfilePicture?: boolean;
  dropZoneRef?: React.RefObject<HTMLButtonElement | null>;
  skipWaitingForCompletion?: boolean;
  onJobStarted?: (jobId: string) => void;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState("");
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const imageSrcRef = useRef<string | null>(null); // used for instant rendering

  // Only use the job data tracker if we're not skipping completion
  const { jobData, progress } = useWaitForJobData<UploadProfilePictureJobData>({
    jobId: skipWaitingForCompletion ? "" : jobId,
    jobType: "UploadProfilePicture",
  });

  const { user, jwt, userIsLoading, refreshUser } = useUser();
  const { handle } = user ?? {};

  // refresh user and revalidate page on job completion
  useEffect(() => {
    if (jobId && jobData) {
      setJobId("");

      if (onUploadSuccess) {
        // Pass the picture_uri from the job data to the parent component
        onUploadSuccess(jobData.pictureURI);
      } else {
        if (showToasts) toast.success("Profile picture updated");
        if (handle) {
          refreshUser(true);
          revalidateProfilePage(handle);
        }
      }
    }
  }, [jobId, jobData, handle, onUploadSuccess, showToasts, refreshUser]);

  const [fileUploadInitiated, setFileUploadInitiated] = useState(false);

  useEffect(() => {
    if (imageSrc) onImageSelected?.(imageSrc);
  }, [imageSrc]);

  // Listens for changes in `processAnyUploads`, to trigger any pending uploads
  useEffect(() => {
    if (processAnyUploads && selectedFile && !jobId && !fileUploadInitiated) {
      uploadFile(selectedFile);
      setFileUploadInitiated(true);
    }
  }, [processAnyUploads, selectedFile, jobId, fileUploadInitiated]);

  // set imageSrc from user's picture_uri
  useEffect(() => {
    if (
      useUserProfilePicture &&
      !userIsLoading &&
      user?.picture_uri &&
      !selectedFile
    ) {
      setImageSrc(getFilebaseUrl(user.picture_uri));
    }
  }, [userIsLoading, user?.picture_uri, selectedFile]);

  // Setup drag and drop handlers if dropZoneRef is provided
  useEffect(() => {
    if (!dropZoneRef?.current) return;

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (!e.dataTransfer) return;

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        processFile(files[0]);
      }
    };

    const element = dropZoneRef.current;

    element.addEventListener("dragover", handleDragOver);
    element.addEventListener("dragenter", handleDragEnter);
    element.addEventListener("dragleave", handleDragLeave);
    element.addEventListener("drop", handleDrop);

    return () => {
      if (element) {
        element.removeEventListener("dragover", handleDragOver);
        element.removeEventListener("dragenter", handleDragEnter);
        element.removeEventListener("dragleave", handleDragLeave);
        element.removeEventListener("drop", handleDrop);
      }
    };
  }, [dropZoneRef]);

  const handleClick = () => fileInputRef.current?.click();

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    processFile(event.target.files?.[0]);
  };

  const resetImagePreview = () => {
    setFileUploadInitiated(false);
    setSelectedFile(null);
    setImageSrc(
      useUserProfilePicture && user?.picture_uri
        ? getFilebaseUrl(user.picture_uri)
        : null,
    );
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (onImageSelected) {
      onImageSelected(null);
    }
  };

  const processFile = (file: File | undefined) => {
    if (!file) return;

    const isFileTypeSupported = isSupportedImageFormat(file.type);
    const isFileSizeValid = file.size <= MAX_AVATAR_FILE_SIZE_IN_BYTES;

    if (!isFileTypeSupported) {
      toast.error("File type not supported");
      setUploadError("File type not supported");
      resetImagePreview();
      return;
    }

    if (!isFileSizeValid) {
      const errorMessage = `Image exceeds max size of ${MAX_AVATAR_FILE_SIZE}MB, please try again`;
      toast.error(errorMessage);
      setUploadError(errorMessage);
      resetImagePreview();
      return;
    }

    setUploadError(null);
    setSelectedFile(file);

    setFileUploadInitiated(false);

    const newImageSrc = URL.createObjectURL(file);
    imageSrcRef.current = newImageSrc; // instantly render the selected file
    setImageSrc(newImageSrc);

    if (processAnyUploads) {
      // upload immediately, for cases such as profile page avatar upload
      uploadFile(file);
      setFileUploadInitiated(true);
    }
  };

  const uploadFile = useCallback(
    (file: File) => {
      const formData = new FormData();
      formData.append("imageFile", file);
      formData.append("uuid", generateUUID());

      if (invitedUserId) {
        formData.append("invitedUserId", invitedUserId);
      }

      setIsUploading(true);
      uploadAvatar(formData, jwt)
        .then((receivedJobId) => {
          setJobId(receivedJobId);

          // If we're skipping completion wait and a callback was provided,
          // notify the parent component about the started job
          if (skipWaitingForCompletion && onJobStarted) {
            onJobStarted(receivedJobId);
          }
        })
        .catch((error) => {
          setSelectedFile(null);
          const errorMessage =
            "Failed to upload profile picture. Please try again.";
          setUploadError(errorMessage);
          toast.error(errorMessage);
          console.error("Failed to upload profile picture: ", error);
          resetImagePreview();
        })
        .finally(() => setIsUploading(false));
    },
    [invitedUserId, skipWaitingForCompletion, onJobStarted, jwt],
  );

  // Cleanup blob URLs when component unmounts or when selectedFile changes
  useEffect(
    () => () => {
      if (selectedFile) URL.revokeObjectURL(imageSrc ?? "");
    },
    [selectedFile, imageSrc],
  );

  return {
    fileInputRef,
    imageSrc: imageSrcRef.current ?? imageSrc,
    isUploading,
    uploadProgress: progress,
    uploadError,
    handleClick,
    handleImageChange,
    resetImagePreview,
  };
};
