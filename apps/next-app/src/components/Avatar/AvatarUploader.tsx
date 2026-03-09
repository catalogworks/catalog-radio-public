"use client";

// Components
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Image from "next/image";

// Constants
import { SUPPORTED_IMAGE_FORMATS_STRING } from "@/constants/forms/upload/upload";

// Utils
import { cn } from "@/utils/tailwind";

// Hooks
import { useImageUpload } from "@/hooks/useImageUpload";

// Types
import type { Address } from "viem";

/**
 * This component handles uploading user profile pictures with the following features:
 * - Validates file type and size before upload
 * - Controls when the upload actually occurs
 * - Accepts an optional children prop, which when clicked opens the file selector
 * - When showButton is true, defaults to a button, which also opens the file selector
 *
 * Usage:
 * 1. For immediate upload (Profile Avatar):
 *    <AvatarUploader
 *      userId={user.id}
 *      handle={user.handle}
 *      showButton={true}
 *      onImageSelected={handleImageSelected}
 *      processAnyUploads={true} // Default value, upload happens immediately on file selection
 *    />
 *
 * 2. For delayed upload (New Artist flow):
 *    <AvatarUploader
 *      userId={artist.id}
 *      onImageSelected={setAvatarSrc}
 *      processAnyUploads={false} // Don't upload immediately
 *      invitedUserId={generatedId} // Only set this once you have the ID
 *      onUploadSuccess={handleAvatarUploadSuccess} // Callback to update form with picture URI
 *     >
 *      {clickable component for triggering file selector}
 *    </AvatarUploader>
 *
 *    Then change processAnyUploads to true once you're ready to trigger the upload.
 */

type AvatarUploaderProps = {
  userId: Address;
  handle?: string;
  onImageSelected?: (imageSrc: string | null) => void;
  onUploadSuccess?: (pictureUri?: string) => void;
  buttonClassName?: string;
  invitedUserId?: Address;
  processAnyUploads?: boolean;
  children?: React.ReactNode;
  showButton: boolean;
  showToasts: boolean;
  useUserProfilePicture?: boolean;
  dropZoneRef?: React.RefObject<HTMLButtonElement | null>;
  onJobStarted?: (jobId: string) => void;
  skipWaitingForCompletion?: boolean;
};

export const AvatarUploader = ({
  invitedUserId,
  showButton,
  onImageSelected,
  showToasts = true,
  onUploadSuccess,
  children,
  useUserProfilePicture = true,
  buttonClassName,
  processAnyUploads = true,
  dropZoneRef,
  onJobStarted,
  skipWaitingForCompletion = false,
}: AvatarUploaderProps) => {
  const { handleClick, handleImageChange, fileInputRef, isUploading } =
    useImageUpload({
      showToasts,
      useUserProfilePicture,
      invitedUserId,
      onUploadSuccess,
      processAnyUploads,
      onImageSelected,
      dropZoneRef,
      onJobStarted,
      skipWaitingForCompletion,
    });
  return (
    <>
      {showButton ? (
        <Button
          variant="iconCircle"
          className={cn(
            buttonClassName || "absolute bottom-0 right-0 -translate-y-2",
          )}
          onClick={handleClick}
          disabled={isUploading}
        >
          <Image
            alt="Add a profile picture"
            src="/assets/icons/misc/add.svg"
            width={12}
            height={12}
            className="select-none"
            draggable="false"
          />
        </Button>
      ) : (
        <div className="cursor-pointer" onClick={handleClick}>
          {children}
        </div>
      )}

      <Input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept={SUPPORTED_IMAGE_FORMATS_STRING}
        onChange={handleImageChange}
        disabled={isUploading}
      />
    </>
  );
};
