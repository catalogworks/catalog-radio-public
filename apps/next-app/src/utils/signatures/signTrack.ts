// Types
import type { TrackSignature } from "@/actions/signatures";
import type { UploadTrackJobData } from "@/types/jobs";
import type { SignTypedDataMutateAsync } from "wagmi/query";

// Utils
import { getCR1155SignTypedDataParametersAndEncodedData } from "@catalogworks/cdk-viem/crutils";
import { numberToUSDCAmount } from "@catalogworks/cdk-viem/utils";
import { getChainIdForEnv } from "../chains";

// Types
import type { SignTypedDataParameters } from "viem";

/**
 * Signs a single track with an artists wallet, allowing the track to be lazily purchased
 * @param trackDataToSign - track data to sign
 * @param signingFunction - function for signing (either embedded or injected)
 * @returns signature data
 * */
export const signTrackWithArtistWallet = async (
  { track_id, signed_token_data, signTypedDataParams }: TrackDataToSign,
  signingFunction: SignTypedDataMutateAsync<unknown>,
  isEmbeddedWallet: boolean,
) => {
  const res = await signingFunction({
    ...signTypedDataParams,
  });

  return {
    track_id,
    signature: res,
    signed_token_data,
    transaction_hash: null,
  } as TrackSignature;
};

export interface TrackDataToSign {
  track_id: string;
  signed_token_data: `0x${string}`;
  signTypedDataParams: SignTypedDataParameters;
}

export const constructTrackDataToSign = (
  track: UploadTrackJobData,
  artist: `0x${string}`,
  crContractAddress: `0x${string}`,
  nonce: number,
  isEmbedded: boolean,
  artistPayoutAddress?: `0x${string}`,
): TrackDataToSign => {
  const tokenPrice = numberToUSDCAmount(track.price);

  // NOTE: embedded signing is unable to handle bigints, so we convert to numbers
  // however we need to cast back to bigint in order for getCR115Signed... to be :-)
  const { signTypedDataParams, encodedData } =
    getCR1155SignTypedDataParametersAndEncodedData(
      crContractAddress,
      artist,
      getChainIdForEnv(),
      {
        type: "CR1155TokenConfig",
        message: {
          artist: artist,
          artistPayoutAddress: artistPayoutAddress || artist,
          tokenPrice: (isEmbedded
            ? tokenPrice.toString()
            : tokenPrice) as bigint,
          contentHash: track.contentHash as `0x${string}`,
          uri: track.arweaveTxIdMetadata,
          nonce: (isEmbedded ? nonce.toString() : BigInt(nonce)) as bigint,
        },
      },
    );

  return {
    track_id: track.trackId,
    signed_token_data: encodedData,
    signTypedDataParams,
  };
};
