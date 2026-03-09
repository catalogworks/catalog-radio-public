// Utils
import { getCR1155SignTypedDataParametersAndEncodedData } from "@catalogworks/cdk-viem/crutils";
import { makeGqlRequest } from "../requests";

// Types
import { GetCollectionSignaturesByUserIdDocument } from "@/gql/types/__generated__/hasura/graphql";
import type { ChainId } from "@0xsplits/splits-sdk/constants";
import type { Address, SignTypedDataParameters } from "viem";

const constructCRCSignedData = (
  deterministicAddress: Address,
  artistName: string,
  artist: Address,
  nonce: number,
  isEmbedded: boolean,
  chainId: ChainId,
): {
  signTypedDataParams: SignTypedDataParameters;
  encodedData: `0x${string}`;
} => {
  // NOTE: embedded signing is unable to handle bigints, so we convert to numbers
  // however we need to cast back to bigint in order for getCR1155Signed... to be :-)
  return getCR1155SignTypedDataParametersAndEncodedData(
    deterministicAddress,
    artist,
    chainId,
    {
      type: "CR1155SetupConfig",
      message: {
        artist: artist,
        operator: artist,
        contractURI: process.env.CRC_CONTRACT_URI as string,
        name: artistName,
        nonce: (isEmbedded ? nonce.toString() : BigInt(nonce)) as bigint,
      },
    },
  );
};

/**
 * Collects the signature necessary to deploy a CRContract for an artist
 * */
export const signCRCWithArtistWallet = async <WalletType>(
  wallet: WalletType,
  artistName: string,
  artist: Address,
  nonce: number,
  signingFunction: (data: SignTypedDataParameters) => Promise<string>,
  isEmbedded: boolean,
  chainId: ChainId,
  getCRC: (
    wallet: WalletType,
    artist: Address,
    artistName: string,
  ) => Promise<Address>,
) => {
  const deterministicAddress = await getCRC(wallet, artist, artistName);

  // NOTE: embedded signing is unable to handle bigints, so we convert to numbers
  // however we need to cast back to bigint in order for getCR1155Signed... to be :-)

  const sigData = constructCRCSignedData(
    deterministicAddress,
    artistName,
    artist,
    nonce,
    isEmbedded,
    chainId,
  );

  const res = await signingFunction({ ...sigData.signTypedDataParams });

  return {
    creator_id: artist.toLowerCase(),
    signature: res,
    signed_token_data: sigData.encodedData,
    nonce,
    chain_id: chainId,
  };
};

/**
 * Fetches the signature related to deploying a CRContract
 * */
export const fetchCRCSignatureForArtist = async (
  userId: Address,
  chainId: ChainId,
  jwt: string,
) => {
  const res = await makeGqlRequest({
    operation: GetCollectionSignaturesByUserIdDocument,
    vars: { chainId, userId: userId.toLowerCase() },
    jwt,
  });

  return res.data?.collection_signatures[0];
};
