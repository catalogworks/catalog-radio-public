// Hooks
import { useCallback, useEffect, useState } from "react";

// Utils
import {
  getLocalReleasePurchases,
  getLocalTrackPurchases,
  storeLocalReleasesPurchasesInRedis,
  storeLocalTrackPurchasesInRedis,
} from "@/actions/localPurchases";

export const useRecentPurchaseStorage = (userId: `0x${string}` | undefined) => {
  const [locallyPurchasedCRTracks, setLocallyPurchasedCRTracks] = useState<
    string[]
  >([]);
  const [locallyPurchasedCRReleases, setLocallyPurchasedCRReleases] = useState<
    string[]
  >([]);

  useEffect(() => {
    if (userId) {
      getLocalTrackPurchases(userId).then(setLocallyPurchasedCRTracks);
      getLocalReleasePurchases(userId).then(setLocallyPurchasedCRReleases);
    }
  }, [userId]);

  const storePurchasedTrackInRedis = useCallback(
    (trackId: string) => {
      if (!userId) {
        return;
      }
      const trackIds = [...locallyPurchasedCRTracks, trackId];
      storeLocalTrackPurchasesInRedis(userId, trackIds);
      setLocallyPurchasedCRTracks(trackIds);
    },
    [userId, locallyPurchasedCRTracks],
  );

  const storePurchasedReleaseInRedis = useCallback(
    (releaseId: string) => {
      if (!userId) {
        return;
      }
      const releaseIds = [...locallyPurchasedCRReleases, releaseId];
      storeLocalReleasesPurchasesInRedis(userId, releaseIds);
      setLocallyPurchasedCRReleases(releaseIds);
    },
    [userId, locallyPurchasedCRReleases],
  );

  return {
    locallyPurchasedCRTracks,
    locallyPurchasedCRReleases,
    storePurchasedTrackInRedis,
    storePurchasedReleaseInRedis,
  };
};
