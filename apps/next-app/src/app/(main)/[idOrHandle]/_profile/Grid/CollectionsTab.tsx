// Components
import { CollectionGrid } from "./CollectionGrid";

// Utils
import { getProfileCollection } from "@/utils/api/profiles";
import {
  getLocalReleasePurchasesInRedis,
  getLocalTrackPurchasesInRedis,
} from "@/utils/localPurchases";

// Types
import type { Address } from "viem";
import type { UserProfile } from "@/types/selectors";

export const CollectionTab = async ({
  userId,
  isOwner,
  user,
}: {
  userId: Address;
  isOwner: boolean;
  user: UserProfile;
}) => {
  const locallyPurchasedCRTracks = !isOwner
    ? []
    : await getLocalTrackPurchasesInRedis(userId);
  const locallyPurchasedCRReleases = !isOwner
    ? []
    : await getLocalReleasePurchasesInRedis(userId);

  const { collection, localReleases, localTracks } = await getProfileCollection(
    {
      userId,
      trackIds: locallyPurchasedCRTracks,
      releaseIds: locallyPurchasedCRReleases,
    },
  );
  return (
    <CollectionGrid
      isOwner={isOwner}
      user={user as UserProfile}
      localReleases={localReleases}
      localTracks={localTracks}
      collection={collection}
    />
  );
};
