// Utils
import { getCR1155SignTypedDataParametersAndEncodedData } from "@catalogworks/cdk-viem/crutils";
import { numberToUSDCAmount } from "@catalogworks/cdk-viem/utils";
import { getChainIdForEnv } from "../chains";

// Types
import type { Album_Mint_Configurations_Insert_Input } from "@/gql/types/__generated__/hasura/graphql";
import type { UploadReleaseJobData } from "@/types/jobs";
import type { SignTypedDataParameters } from "viem";
import type { Nonces } from "../contracts";

/**
 * Converts the bigints within the sign typed data to numbers, so it can be stored as jsonb
 * */
const toSerializableAlbumMintConfiguration = (
  data: SignTypedDataParameters,
) => {
  const { message } = data;
  return {
    ...data,
    message: {
      ...message,
      albumPrice: Number.parseInt(message.albumPrice?.toString() as string),
      tokenIds: (message.tokenIds as bigint[]).map((id: bigint) =>
        Number.parseInt(id.toString()),
      ),
      nonce: Number.parseInt(message.nonce?.toString() as string),
    },
  };
};

export interface SignReleaseArguments {
  crContractAddress: `0x${string}`;
  artist: `0x${string}`;
  release: UploadReleaseJobData;
  nonce: number;
  payoutAddress?: `0x${string}`;
  nextTokenId: number;
  isEmbedded: boolean;
  trackTokenIds: Nonces["trackTokenIds"];
}

const constructCR1155AlbumConfig = (
  isEmbedded: boolean,
  crContractAddress: `0x${string}`,
  artist: `0x${string}`,
  fundsRecipient: `0x${string}`,
  albumPrice: bigint,
  tokenIds: number[],
  nonce: number,
) => {
  // NOTE: embedded signing is unable to handle bigints, so we convert to strings
  // however we need to cast back to bigint in order for getCR1155Signed... to be :-)
  const { signTypedDataParams, encodedData } =
    getCR1155SignTypedDataParametersAndEncodedData(
      crContractAddress,
      artist,
      getChainIdForEnv(),
      {
        type: "CR1155AlbumConfig",
        message: {
          fundsRecipient,
          albumPrice: (isEmbedded
            ? albumPrice.toString()
            : albumPrice) as bigint,
          tokenIds: tokenIds.map((tokenId) =>
            isEmbedded ? tokenId.toString() : BigInt(tokenId),
          ) as bigint[],
          nonce: (isEmbedded ? nonce.toString() : BigInt(nonce)) as bigint,
        },
      },
    );

  // TODO - remove column from db
  const signature = "0xDeprecated";
  return { signature, signTypedDataParams, encodedData };
};

/**
 * Predicts the tokenIds to use in an AlbumMintConfiguration signature for a release
 * @param numberOfTracks - the number of tracks in the release being signed
 * @param trackTokenIds - mapping of trackId to tokenId (if any)
 * @param nextTokenId - the next available tokenId to use in a signature
 * */
const predictTokenIdsForRelease = (
  numberOfTracks: number,
  trackTokenIds: Nonces["trackTokenIds"],
  nextTokenId: number,
): number[] => {
  const tokenIds: number[] = [];
  const existingTokenIds = Object.values(trackTokenIds).map((x) =>
    Number.parseInt(x),
  );
  let nextPredictedToken = nextTokenId;

  for (let i = 0; i < numberOfTracks; i++) {
    if (i < existingTokenIds.length) {
      // existing tokenIds-- tracks that are already on-chain-- are used as-is
      tokenIds.push(existingTokenIds[i]);
    } else {
      // new tracks-- that are not yet onchain-- are given a predicted tokenId, based on the next available tokenId
      tokenIds.push(nextPredictedToken);
      nextPredictedToken++;
    }
  }

  return tokenIds;
};

/**
 * Signs a release with an artist wallet, returning signed data and signatures to be stored in db
 * */
export const constructAlbumMintConfiguration = ({
  artist,
  crContractAddress,
  release,
  nonce,
  payoutAddress,
  nextTokenId,
  isEmbedded,
  trackTokenIds,
}: SignReleaseArguments): Album_Mint_Configurations_Insert_Input[] => {
  const tokenIds = predictTokenIdsForRelease(
    release.tracks.length,
    trackTokenIds,
    nextTokenId,
  );
  const albumPrice = numberToUSDCAmount(release.price);

  const { signTypedDataParams, encodedData, signature } =
    constructCR1155AlbumConfig(
      isEmbedded,
      crContractAddress,
      artist,
      payoutAddress || artist,
      albumPrice,
      tokenIds,
      nonce,
    );

  const maxTokenId = Math.max(...tokenIds);
  const signatures: Album_Mint_Configurations_Insert_Input[] = [
    {
      release_id: release.releaseId,
      signature,
      nonce: nonce,
      max_token_id: maxTokenId,
      signed_token_data: encodedData,
      signed_token_data_json:
        toSerializableAlbumMintConfiguration(signTypedDataParams),
    },
  ];
  return signatures;
};
