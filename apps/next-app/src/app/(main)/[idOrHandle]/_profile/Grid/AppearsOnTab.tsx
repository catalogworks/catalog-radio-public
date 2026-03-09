// Components
import { AppearsOnGrid } from "./AppearsOnGrid";

// Constants
import { FETCH_LIMIT } from "@/constants/profile";

// Utils
import { getAppearsOnWithLimit } from "@/utils/api/profiles";

// Types
import type { UserProfile } from "@/types/selectors";
import type { Address } from "viem";

type AppearsOnTabProps = {
  user: UserProfile;
  userId: Address;
};

export const AppearsOnTab = async ({ user, userId }: AppearsOnTabProps) => {
  const appearsOnTracks = await getAppearsOnWithLimit({
    handle: userId,
    offset: 0,
    limit: FETCH_LIMIT,
  });

  return (
    <AppearsOnGrid
      creatorId={user.id}
      handle={user.handle}
      initialAppearsOn={appearsOnTracks}
    />
  );
};
