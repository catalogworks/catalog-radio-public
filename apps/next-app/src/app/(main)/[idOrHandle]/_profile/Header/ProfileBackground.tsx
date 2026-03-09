"use client";

// Components
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Image from "next/image";
import { AddImage } from "@/components/icons/misc/AddImage";

// Hooks
import { useState, useRef, useEffect } from "react";
import { useUser } from "@/store/UserContext";
import { useWaitForJobData } from "@/hooks/useWaitForJobData";

// Constants
import { MAX_PROFILE_HEADER_FILE_SIZE_IN_BYTES } from "@/constants/forms/minMax";
import { SUPPORTED_HEADER_IMAGE_FORMATS_STRING } from "@/constants/forms/upload/upload";

// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { isSupportedHeaderImageFormat } from "@/utils/uploadProfileHeader";
import { uploadProfileHeader } from "@/utils/uploadProfileHeader";
import { getFilebaseUrl } from "@/utils/links";
import { validateMinimumImageDimensions } from "@/utils/images";
import { toast } from "sonner";
import { generateUUID } from "@/utils/id";

// Actions
import { revalidateProfilePage } from "@/actions/cache";
import { updateUserProfileHeader } from "@/actions/users";

// Types
import type { UserProfile } from "@/types/selectors";
import type { UploadProfileHeaderJobData } from "@/types/jobs";
import type { Address } from "viem";

type ProfileBackgroundProps = {
  user: UserProfile;
  isOwner: boolean;
  isLabelViewingArtistInRoster: boolean;
};

export const ProfileBackground = ({
  user,
  isOwner,
  isLabelViewingArtistInRoster,
}: ProfileBackgroundProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { id, name, handle, background_uri } = user;
  const { jwt, refreshUser } = useUser();
  const [jobId, setJobId] = useState("");

  const { jobData } = useWaitForJobData<UploadProfileHeaderJobData>({
    jobId,
    jobType: "UploadProfileHeader",
  });

  // refresh user and revalidate page on job completion
  useEffect(() => {
    if (jobId && jobData) {
      if (isLabelViewingArtistInRoster) {
        const { pictureURI } = jobData;
        updateUserProfileHeader(user.id as Address, pictureURI).then((res) => {
          if (!res.success) {
            toast.error("Failed to update profile header");
          } else {
            toast.success("Profile header updated");
            revalidateProfilePage(handle);
          }
          setJobId("");
        });
      } else {
        refreshUser();
        revalidateProfilePage(handle);
        setJobId("");
        toast.success("Profile header updated");
      }
    }
  }, [jobId, jobData, handle, refreshUser, isLabelViewingArtistInRoster]);

  const imageSrc = selectedFile
    ? URL.createObjectURL(new Blob([selectedFile], { type: selectedFile.type }))
    : background_uri
      ? getFilebaseUrl(background_uri)
      : null;

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => fileInputRef.current?.click();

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

      if (isLabelViewingArtistInRoster) {
        formData.append("invitedUserId", user.id);
      }

      uploadProfileHeader(formData, jwt)
        .then((jobId) => setJobId(jobId))
        .catch((error) => {
          captureException(error);
          setContext("uploadProfileHeader", {
            userId: id,
            name,
            handle,
            background_uri,
          });
          toast.error("Something went wrong, please try again");
        });
    } catch (_error) {
      toast.error("Error validating image");
      resetImagePreview();
    }
  };

  return (
    <div
      data-nosnippet
      className="relative -ml-[calc((100vw-100%)/2)] -mr-[calc((100vw-100%)/2)] -mt-8 h-[90px] w-screen overflow-hidden md:h-[180px]"
    >
      {(isOwner || isLabelViewingArtistInRoster) && (
        <div className="absolute right-4 top-4 z-10 flex gap-2">
          <Input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleImageChange}
            accept={SUPPORTED_HEADER_IMAGE_FORMATS_STRING}
          />
          <Button onClick={handleClick} variant="icon" size="iconSmall">
            <AddImage
              title="Upload a profile header"
              color="var(--palette-secondary-foreground)"
            />
          </Button>
        </div>
      )}

      {imageSrc ? (
        <>
          <Image
            src={imageSrc}
            alt="Profile header"
            fill
            className="object-cover blur-[10px]"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#444444] via-[#292929] to-secondary opacity-60" />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#444444] via-[#292929] to-secondary opacity-60" />
      )}
    </div>
  );
};
