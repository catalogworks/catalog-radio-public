"use server";

// Constants
import {
  PURCHASED_CR_RELEASES,
  PURCHASED_CR_TRACKS,
} from "@/constants/localPurchases";
import { previewRedis } from "@/constants/redis";

// Utils
import {
  getLocalReleasePurchasesInRedis,
  getLocalTrackPurchasesInRedis,
} from "@/utils/localPurchases";

// Types
import type { UUID } from "@/types/misc";
import type { Address } from "viem";

const storeLocalPurchasesInRedis = async (
  keyPrefix: string,
  userId: Address,
  entityIds: UUID[],
) => {
  const key = `${keyPrefix}.${userId}`;
  await previewRedis.set(key, JSON.stringify(entityIds), {
    ex: 60 * 30, // 30 minutes
  });
};

export const storeLocalTrackPurchasesInRedis = async (
  userId: Address,
  trackIds: UUID[],
) => {
  await storeLocalPurchasesInRedis(PURCHASED_CR_TRACKS, userId, trackIds);
};

export const storeLocalReleasesPurchasesInRedis = async (
  userId: Address,
  releaseIds: UUID[],
) => {
  await storeLocalPurchasesInRedis(PURCHASED_CR_RELEASES, userId, releaseIds);
};

export const getLocalTrackPurchases = async (userId: Address) => {
  return await getLocalTrackPurchasesInRedis(userId);
};

export const getLocalReleasePurchases = async (userId: Address) => {
  return await getLocalReleasePurchasesInRedis(userId);
};
