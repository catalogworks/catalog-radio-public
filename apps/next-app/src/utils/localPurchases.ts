// Constants
import {
  PURCHASED_CR_RELEASES,
  PURCHASED_CR_TRACKS,
} from "@/constants/localPurchases";
import { previewRedis } from "@/constants/redis";

// Types
import type { Address } from "viem";
import type { UUID } from "@/types/misc";

const getLocalPurchases = async (
  prefix: string,
  userId: Address,
): Promise<UUID[]> => {
  const key = `${prefix}.${userId}`;

  try {
    return (await previewRedis.get(key)) || [];
  } catch (_error) {
    throw new Error("Failed to fetch local purchases data");
  }
};

export const getLocalTrackPurchasesInRedis = async (userId: Address) => {
  return await getLocalPurchases(PURCHASED_CR_TRACKS, userId);
};

export const getLocalReleasePurchasesInRedis = async (userId: Address) => {
  return await getLocalPurchases(PURCHASED_CR_RELEASES, userId);
};

const TRACK_COLLECTION_KEY = "trackCollection";
const RELEASE_COLLECTION_KEY = "releaseCollection";

/**
 * Saves track and release collections to localStorage for instant UI updates
 * @param trackCollection - Set of track UUIDs owned by the user
 * @param releaseCollection - Set of release UUIDs owned by the user
 */
export const saveCollectionsToLocalStorage = (
  trackCollection: Set<UUID>,
  releaseCollection: Set<UUID>,
): void => {
  try {
    localStorage.setItem(
      TRACK_COLLECTION_KEY,
      JSON.stringify(Array.from(trackCollection)),
    );
    localStorage.setItem(
      RELEASE_COLLECTION_KEY,
      JSON.stringify(Array.from(releaseCollection)),
    );
  } catch (error) {
    console.error("Failed to save collections to localStorage:", error);
  }
};

/**
 * Loads track and release collections from localStorage for instant UI updates
 * @returns Object containing trackCollection and releaseCollection Sets
 */
export const loadCollectionsFromLocalStorage = (): {
  trackCollection: Set<UUID>;
  releaseCollection: Set<UUID>;
} => {
  const defaultCollections = {
    trackCollection: new Set<UUID>(),
    releaseCollection: new Set<UUID>(),
  };

  try {
    const storedTracks = localStorage.getItem(TRACK_COLLECTION_KEY);
    const storedReleases = localStorage.getItem(RELEASE_COLLECTION_KEY);

    return {
      trackCollection: storedTracks
        ? new Set(JSON.parse(storedTracks))
        : new Set(),
      releaseCollection: storedReleases
        ? new Set(JSON.parse(storedReleases))
        : new Set(),
    };
  } catch (error) {
    console.error("Failed to load collections from localStorage:", error);
    return defaultCollections;
  }
};

/**
 * Clears track and release collections from localStorage
 * Called when user logs out or context is reset
 */
export const clearCollectionsFromLocalStorage = (): void => {
  try {
    localStorage.removeItem(TRACK_COLLECTION_KEY);
    localStorage.removeItem(RELEASE_COLLECTION_KEY);
  } catch (error) {
    console.error("Failed to clear collections from localStorage:", error);
  }
};
