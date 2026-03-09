"use client";

// Components
import { Avatar } from "@/components/Avatar/Avatar";
import { Text } from "@/components/ui/Typography";

// Utils
import { getOptimizedImageUrl } from "@/utils/images";
import { getFilebaseUrl } from "@/utils/links";
import { type Address, isAddress } from "viem";
import {
  EnsManager,
  getHandleOrEnsName,
  getProfileOrEnsAvatarSrc,
} from "@/utils/ens";

// Hooks
import { useEffect, useState } from "react";

// Types
import type { UserSearchResult } from "@/types/users";

export const UserResult = ({
  inputIsEmail,
  inputValue,
  user,
}: { inputIsEmail?: boolean; inputValue?: string; user: UserSearchResult }) => {
  const { id, name, handle, picture_uri, email } = user || {};
  const profileAvatarSrc = picture_uri ? getFilebaseUrl(picture_uri) : "";

  // ensure we don't show wallet addresses for names, falling back on `inputValue` (i.e. the email) for direct matches
  const displayName =
    inputValue && inputIsEmail && id.startsWith(name)
      ? inputValue
      : (name ?? email ?? id);

  const [displayText, setDisplayText] = useState(displayName);
  const [avatarSrc, setAvatarSrc] = useState("");

  useEffect(() => {
    const optimizedImageUrl = getOptimizedImageUrl({
      imageUri: profileAvatarSrc,
      isAvatar: true,
    });
    setAvatarSrc(optimizedImageUrl);

    const fetchEnsInfo = async () => {
      if (isAddress(displayName)) {
        const { ensName, ensAvatar } = await EnsManager.getEnsInfo(
          id as Address,
        );
        const userNameOrEnsName = getHandleOrEnsName(ensName, displayName);
        const avatarSrc = getProfileOrEnsAvatarSrc(ensAvatar, profileAvatarSrc);
        setAvatarSrc(avatarSrc);
        setDisplayText(userNameOrEnsName);
      } else {
        setDisplayText(displayName);
        setAvatarSrc(optimizedImageUrl);
      }
    };

    fetchEnsInfo();
  }, [id, displayName, profileAvatarSrc]);

  if (!user) return null;
  return (
    <div className="flex w-full shrink items-center gap-x-3 font-sans font-normal">
      <Avatar userId={id} username={name} src={avatarSrc} className="h-6 w-6" />
      <div className="flex min-w-0 shrink flex-col">
        <Text className="truncate text-sm">{displayText}</Text>
        {handle && (
          <Text className="truncate text-sm text-muted-foreground">
            @{handle}
          </Text>
        )}
      </div>
    </div>
  );
};
