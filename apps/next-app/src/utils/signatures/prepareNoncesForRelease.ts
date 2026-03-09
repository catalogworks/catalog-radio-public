// Constants
import { addresses as CatalogAddresses } from "@catalogworks/cdk-viem/addresses";

// Types
import { type Address, getAddress, type WalletClient } from "viem";
import { baseSepolia } from "viem/chains";

// Utils
import {
  getCRContractByUserId,
  getCurrentNoncesForCRContract,
} from "../contracts";
import { CatalogReleaseFactory } from "@catalogworks/cdk-viem/catalogreleasefactory";
import { getChainIdForEnv } from "../chains";

// Types
import type { UUID } from "@/types/misc";

type PrepareNonceReturnValue =
  | {
      crContractAddress: Address;
      nextArtistNonce: number;
      trackTokenIds: { [trackId: UUID]: string };
      albumId: string | undefined;
      nextCollectionNonce: number;
      nextTokenId: number;
      error?: never;
    }
  | {
      crContractAddress?: never;
      nextCollectionNonce?: never;
      trackTokenIds?: never;
      albumId?: never;
      nextArtistNonce?: never;
      nextTokenId?: never;
      error: true;
    };

/**
 * Returns the CRC address for a user, from the db or generated deterministically (if it does not exist yet)
 * @param wallet - wallet client to use with cdk-viem
 * @param artistId - artist id to fetch CRC address for
 * @param artistName - the artist name to use for deterministic address
 * @param returns CRC address for user
 * */
export const getCRCAddress = async (
  wallet: WalletClient,
  artistId: Address,
  artistName: string,
) => {
  const existingCRC = await getCRContractByUserId(
    artistId.toLowerCase() as Address,
    getChainIdForEnv(),
  );
  if (existingCRC) {
    return getAddress(existingCRC);
  }
  const factoryAddress =
    getChainIdForEnv() === baseSepolia.id
      ? CatalogAddresses.base_sepolia.catalogReleaseFactory
      : CatalogAddresses.base.catalogReleaseFactory;
  const factory = new CatalogReleaseFactory(
    wallet,
    getChainIdForEnv(),
    factoryAddress,
  );

  // NOTE - if the artist changes their name before the CRC is deployed, then the tracks signed with
  // this deterministicAddress will be invalid.
  // We should probably relay the CRC, immediately upon signing the first track
  const deterministicAddress =
    await factory.getDeterministicTokenContractAddress(
      artistId,
      artistId,
      process.env.CRC_CONTRACT_URI as string,
      artistName,
      process.env.THIRDWEB_BACKEND_WALLET as Address,
    );
  return deterministicAddress;
};

/**
 * Prepares the contract address and nonces to be used for an uploaded release.
 */
export const prepareNoncesForRelease = async (
  wallet: WalletClient,
  creatorId: Address,
  artistName: string,
  releaseId: UUID | undefined,
  jwt: string,
): Promise<PrepareNonceReturnValue> => {
  // TODO - write unit test
  try {
    const crContractAddress = await getCRCAddress(
      wallet,
      creatorId,
      artistName,
    );

    const {
      latestArtistNonce,
      latestTokenId,
      latestCollectionNonce,
      trackTokenIds,
      albumId,
    } = await getCurrentNoncesForCRContract(
      crContractAddress.toLowerCase() as Address,
      releaseId,
      jwt,
    );

    return {
      trackTokenIds,
      albumId,
      crContractAddress,
      nextTokenId: latestTokenId + 1,
      nextArtistNonce: latestArtistNonce + 1,
      nextCollectionNonce: latestCollectionNonce + 1,
    };
  } catch (e) {
    return { error: true };
  }
};
