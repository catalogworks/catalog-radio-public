// Constants
import {
  GetCrContractByUserIdDocument,
  GetCurrentNonceForContractAddressDocument,
} from "@/gql/types/__generated__/hasura/graphql";

// Utils
import { makeGqlRequest } from "./requests";

// Types
import type { Address } from "viem";
import type { UUID } from "@/types/misc";

export const getCRContractByUserId = async (
  userId: Address,
  chainId: number,
) => {
  try {
    const res = await makeGqlRequest({
      operation: GetCrContractByUserIdDocument,
      vars: { userId, chainId },
    });

    return (res.data?.cr_contracts[0]?.contract_address as Address) ?? null;
  } catch (e) {
    return null;
  }
};

export interface Nonces {
  latestArtistNonce: number;
  latestTokenId: number;
  latestCollectionNonce: number;
  trackTokenIds: { [trackId: string]: string };
  albumId: string | undefined;
}

/**
 * Returns the current nonces and latest tokenIds necessary to sign an album-worth of tracks
 * */
export const getCurrentNoncesForCRContract = async (
  contractAddress: Address,
  releaseId: UUID | undefined,
  jwt: string,
): Promise<Nonces> => {
  const res = await makeGqlRequest({
    operation: GetCurrentNonceForContractAddressDocument,
    vars: { contractAddress, releaseId },
    jwt,
  });

  // the latest nonce (for this artist) is the max nonce across all signatures they've signed
  const latestArtistNonce = Math.max(
    res.data?.cr_contracts[0]?.current_token_payout_nonce ?? 1,
    res.data?.cr_contracts[0]?.current_album_payout_nonce ?? 1,
    res.data?.cr_contracts[0]?.current_album_nonce ?? 1,
    res.data?.cr_contracts[0]?.current_nonce ?? 1,
  );

  // determine what tracks have been setup on-chain already
  const trackTokenIds: { [x: string]: string } = {};
  if (res.data?.releases?.[0]) {
    for (const track of res.data?.releases?.[0].tracks || []) {
      const { id, nft_id } = track.track;
      if (nft_id) {
        trackTokenIds[id] = nft_id;
      }
    }
  }

  // determine whether the release (album) has been setup on-chain already
  const albumId = res.data?.releases?.[0]?.album_id || undefined;

  // using both squidward and the tokenIds encoded in the album signatures, determine the "next tokenId".
  const latestTokenId_squidward = 0; // we dont need this anymore

  const latestTokenId = latestTokenId_squidward;

  const latestCollectionNonce =
    res.data?.collection_signatures_aggregate?.aggregate?.max?.nonce ??
    Number.parseInt(process.env.MIN_COLLECTION_NONCE as string);
  console.log("latest collection nonce=", latestCollectionNonce);

  return {
    latestArtistNonce,
    latestTokenId,
    latestCollectionNonce,
    albumId,
    trackTokenIds,
  };
};
