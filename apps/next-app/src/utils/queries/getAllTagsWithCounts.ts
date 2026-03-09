// Utils
import { queryOptions } from "@tanstack/react-query";
import { makeGqlRequest } from "@/utils/requests";
import { getReleaseCountForTag } from "../tags";
import { getChainIdForEnv } from "../chains";

// Types
import { GetAllTagsWithCountsDocument } from "@/gql/types/__generated__/hasura/graphql";
import type { TagWithCount } from "@/types/selectors";

export const getAllTagsWithCountsQueryOptions = queryOptions({
  queryKey: ["get-all-tags-with-counts"],
  queryFn: async () =>
    await makeGqlRequest({
      operation: GetAllTagsWithCountsDocument,
      vars: { chainId: getChainIdForEnv() },
    }),
  select: (res) =>
    res?.data?.tags.sort(
      (a, b) => getReleaseCountForTag(b) - getReleaseCountForTag(a),
    ) as TagWithCount[],
  staleTime: 1000 * 60 * 60 * 24, // 24 hours
});
