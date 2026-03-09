"use server";
import "server-only";

// Utils
import { makeGqlRequest } from "@/utils/requests";
import { getChainIdForEnv } from "../chains";

// Types
import {
  GetTokenByChainContractAndTokenDocument,
  GetTrackByContractAndTokenIdDocument,
  GetLegacyTrackByUrlDocument,
  type Squidward_Cosign_Token,
  type GetLegacyTrackByUrlQueryVariables,
  type GetTrackByContractAndTokenIdQuery,
} from "@/gql/types/__generated__/hasura/graphql";
import type { RecordPageLegacyTrack } from "@/types/selectors";

export const getTrackByContractAndTokenId = async ({
  contractAddress,
  tokenId,
}: Record<string, string>) => {
  const res = await makeGqlRequest({
    operation: GetTrackByContractAndTokenIdDocument,
    vars: { contractAddress, tokenId },
  });
  return res.data?.tracks[0] as GetTrackByContractAndTokenIdQuery["tracks"][0];
};

export const getTrackByL2Token = async ({
  chainId,
  l2ContractAddress,
  l2TokenId,
}: Record<string, string>): Promise<Squidward_Cosign_Token> => {
  const res = await makeGqlRequest({
    operation: GetTokenByChainContractAndTokenDocument,
    vars: { chainId, contractAddress: l2ContractAddress, tokenId: l2TokenId },
  });
  return res.data?.squidward_?.cosign_token[0] as Squidward_Cosign_Token;
};

export const getLegacyTrackByUrl = async (
  vars: Pick<GetLegacyTrackByUrlQueryVariables, "idOrHandle" | "trackShortUrl">,
) => {
  const chainId = getChainIdForEnv();
  const res = await makeGqlRequest({
    operation: GetLegacyTrackByUrlDocument,
    vars: { ...vars, chainId },
  });
  return res.data?.tracks[0] as RecordPageLegacyTrack;
};
