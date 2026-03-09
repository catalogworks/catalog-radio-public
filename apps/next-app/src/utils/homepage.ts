// Utils
import { makeGqlRequest } from "@/utils/requests";

// Constants
import { IS_PROD_ENV } from "@/constants/env";
import { getChainIdForEnv } from "@/utils/chains";

// Types
import {
  GetRecentlyReleasedCreatorsDevDocument,
  GetRecentlyReleasedCreatorsProdDocument,
} from "@/gql/types/__generated__/hasura/graphql";
import type { RecentlyReleasedCreator } from "@/types/feed";
import type { Address } from "viem";

const chainId = getChainIdForEnv();

export const getRecentlyReleasedCreators = async (followerId?: Address) => {
  const operation = IS_PROD_ENV
    ? GetRecentlyReleasedCreatorsProdDocument
    : GetRecentlyReleasedCreatorsDevDocument;

  const res = await makeGqlRequest({
    operation,
    vars: { chainId, followerId: followerId ?? "" }, // need to pass "" if no followerId to filter followers
  });

  const users = res.data?.catalog_users as RecentlyReleasedCreator[];
  return users
    .filter((user, index) => users.findIndex((u) => u.id === user.id) === index)
    .slice(0, 6);
};
