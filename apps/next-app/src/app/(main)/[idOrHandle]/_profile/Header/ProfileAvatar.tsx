"use client";

// Components
import { Avatar } from "@/components/Avatar/Avatar";
import { AvatarUploader } from "@/components/Avatar/AvatarUploader";

// Hooks
import { useCallback, useState } from "react";

// Utils
import { getFilebaseUrl } from "@/utils/links";
import { toast } from "sonner";

// Actions
import { updateUserProfilePicture } from "@/actions/users";

// Types
import type { UserProfile } from "@/types/selectors";
import type { Address } from "viem";

type ProfileAvatarProps = {
  user: UserProfile;
  isOwner: boolean;
  isLabelViewingArtistInRoster: boolean;
};

export const ProfileAvatar = ({
  user,
  isOwner,
  isLabelViewingArtistInRoster,
}: ProfileAvatarProps) => {
  const { name, handle, picture_uri } = user;
  const [avatarImageSrc, setAvatarImageSrc] = useState<string | null>(
    picture_uri ? getFilebaseUrl(picture_uri) : null,
  );

  const handleImageSelected = (imageSrc: string | null) => {
    setAvatarImageSrc(imageSrc);
  };

  const profileUserId = user.id as Address;

  /**
   * called when a label, uploading on behalf of their artist, successfully uploads an avatar
   */
  const onUploadByLabelSuccess = useCallback(
    async (pictureURI?: string) => {
      if (isLabelViewingArtistInRoster && pictureURI) {
        const { success } = await updateUserProfilePicture(
          profileUserId,
          pictureURI,
        );
        if (success) {
          toast.success("Profile picture updated");
        } else {
          toast.error("Failed to upload profile picture. Please try again.");
        }
      }
    },
    [isLabelViewingArtistInRoster, profileUserId],
  );

  return (
    <div className="relative">
      <Avatar
        userId={profileUserId}
        username={name}
        src={avatarImageSrc}
        size="xl"
      />
      {(isOwner || isLabelViewingArtistInRoster) && (
        <AvatarUploader
          userId={profileUserId}
          useUserProfilePicture={false}
          invitedUserId={
            isLabelViewingArtistInRoster && profileUserId
              ? profileUserId
              : undefined
          }
          onUploadSuccess={
            isLabelViewingArtistInRoster ? onUploadByLabelSuccess : undefined
          }
          handle={handle}
          onImageSelected={handleImageSelected}
          showButton
          showToasts
          processAnyUploads // Upload immediately when file is selected
        />
      )}
    </div>
  );
};
