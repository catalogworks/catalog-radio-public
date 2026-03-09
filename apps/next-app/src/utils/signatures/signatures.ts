// Utils
import { numberToUSDCAmount } from "@catalogworks/cdk-viem/utils";
import { generatePrivateKey } from "viem/accounts";
import { getChainIdForEnv } from "../chains";
import { makeGqlRequest } from "../requests";
import { getAddress, type Address } from "viem";

// Constants
import { USDC_ADDRESS } from "@/constants/chains";
import { baseSepolia } from "viem/chains";

// Types
import {
  GetAlbumSignatureForReleaseDocument,
  GetTrackSignatureByIdDocument,
  type GetTrackSignatureByIdQuery,
  type GetAlbumSignatureForReleaseQuery,
} from "@/gql/types/__generated__/hasura/graphql";

export const getTrackSignatureByTrackId = async (trackId: string) => {
  // fetch track data from signatures table
  const res = await makeGqlRequest({
    operation: GetTrackSignatureByIdDocument,
    vars: { trackId },
  });
  return res.data?.tracks[0]
    ?.track_signatures[0] as GetTrackSignatureByIdQuery["tracks"][0]["track_signatures"][0];
};

export const getAlbumSignatureForRelease = async (releaseId: string) => {
  const res = await makeGqlRequest({
    operation: GetAlbumSignatureForReleaseDocument,
    vars: { releaseId },
  });
  return res.data
    ?.album_mint_configurations[0] as GetAlbumSignatureForReleaseQuery["album_mint_configurations"][0];
};

export const constructAuthorizedUsdcTransferArgs = ({
  from,
  to,
  value,
}: {
  from: Address;
  to: Address;
  value: number;
}) => {
  const withdrawalAmountBigInt = numberToUSDCAmount(value);
  const validBefore = BigInt(Math.floor(Date.now() / 1000) + 24 * 3600); // 24hr expiration
  const nonce = generatePrivateKey();

  // note - domain name is slightly different for base vs base sepolia
  const domain = {
    name: getChainIdForEnv() === baseSepolia.id ? "USDC" : "USD Coin",
    version: "2",
    chainId: getChainIdForEnv() as unknown as bigint,
    verifyingContract: getAddress(USDC_ADDRESS),
  };

  const types = {
    EIP712Domain: [
      { name: "name", type: "string" },
      { name: "version", type: "string" },
      { name: "chainId", type: "uint256" },
      { name: "verifyingContract", type: "address" },
    ],
    TransferWithAuthorization: [
      { name: "from", type: "address" },
      { name: "to", type: "address" },
      { name: "value", type: "uint256" },
      { name: "validAfter", type: "uint256" },
      { name: "validBefore", type: "uint256" },
      { name: "nonce", type: "bytes32" },
    ],
  } as const;

  const message = {
    from: getAddress(from),
    to: getAddress(to),
    value: withdrawalAmountBigInt.toString() as unknown as bigint,
    validAfter: "0" as unknown as bigint,
    validBefore: validBefore.toString() as unknown as bigint,
    nonce,
  };

  const primaryType = "TransferWithAuthorization" as const;

  return { domain, types, primaryType, message };
};
