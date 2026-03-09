// Components
import { Avatar } from "@/components/Avatar/Avatar";

// Utils
import { captureException, setContext } from "@sentry/nextjs";
import { EnsManager } from "@/utils/ens";

// Hooks
import { useEffect, useState } from "react";
import { useUser } from "@/store/UserContext";

// Types
import type { AvatarSize } from "@/constants/ui";

type EnsAvatarProps = { size?: AvatarSize };

export const EnsAvatar = ({ size }: EnsAvatarProps) => {
  const { userId, session, avatarSrc } = useUser();

  const [ens, setEns] = useState<{
    ensName: string | null;
    ensAvatar: string | null;
  }>({ ensName: null, ensAvatar: null });

  useEffect(() => {
    if (!userId) return;

    const fetchEns = async () => {
      try {
        const { ensName, ensAvatar } = await EnsManager.getEnsInfo(userId);
        setEns({ ensName, ensAvatar });
      } catch (error) {
        setContext("ENS", { address: userId });
        captureException(error);
        setEns({ ensName: null, ensAvatar: null });
      }
    };

    fetchEns();
  }, [userId]);

  if (!userId) return null;

  return (
    <Avatar
      userId={userId}
      username={session?.name ?? ens.ensName}
      src={avatarSrc ?? ens.ensAvatar}
      size={size}
    />
  );
};
