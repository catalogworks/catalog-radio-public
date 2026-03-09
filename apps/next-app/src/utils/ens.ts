// Utils
import { type Address, type GetEnsNameReturnType, isAddress } from "viem";
import { type GetEnsAvatarReturnType, normalize } from "viem/ens";
import { getPublicClient } from "./getPublicClient";
import { getOptimizedImageUrl } from "./images";

// Constants
import { mainnet } from "viem/chains";

// Types
import type { EnsData } from "@/types/ens";

// EnsManager utilities - Rpc calls made to gather data
const client = getPublicClient(mainnet, process.env.ALCHEMY_MAINNET_ENDPOINT);

const ensInfoObj: {
  [key: Address]: {
    ensName: GetEnsNameReturnType;
    ensAvatar: GetEnsAvatarReturnType;
  };
} = {};

export const getEnsName = async (address: Address) =>
  await client.getEnsName({ address });

const getEnsAvatar = async (ensName: string) => {
  const normalizedEnsName = normalize(ensName);
  const ensAvatar = await client.getEnsAvatar({ name: normalizedEnsName });
  return ensAvatar;
};

const getEnsInfo = async (address: Address) => {
  const addressKey = address.toLowerCase() as Address; // Normalize the address for consistent access
  const storedEnsInfo = ensInfoObj[addressKey];
  if (storedEnsInfo) {
    return storedEnsInfo;
  }

  const ensName = await getEnsName(address);
  if (!ensName) {
    const nullEnsInfo = { ensName: null, ensAvatar: null };
    ensInfoObj[addressKey] = nullEnsInfo;
    return nullEnsInfo;
  }

  const ensAvatar = await getEnsAvatar(ensName);
  const ensInfo: EnsData = { ensName, ensAvatar };

  ensInfoObj[addressKey] = ensInfo;
  return ensInfo;
};

export const EnsManager = { getEnsInfo };

// Presentational related utilities - no fetch calls made
export const getHandleOrEnsName = (ensName: string | null, handle: string) =>
  !isAddress(handle.replace(/@/g, "")) ? handle : (ensName ?? handle);

export const getProfileOrEnsAvatarSrc = (
  ensAvatarSrc: string | null,
  profileAvatarSrc: string | null | undefined,
): string => {
  if (profileAvatarSrc) {
    const optimizedImageUrl = getOptimizedImageUrl({
      imageUri: profileAvatarSrc,
      isAvatar: true,
    });

    return optimizedImageUrl;
  }

  return ensAvatarSrc ?? "";
};
