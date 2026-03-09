// Utils
import { queryOptions } from "@tanstack/react-query";
import { makeGqlRequest } from "@/utils/requests";

// Types
import { GetFeaturedItemsDocument } from "@/gql/types/__generated__/hasura/graphql";
import type { FeaturedItem } from "@/types/selectors";

export const getFeaturedStoriesQueryOptions = queryOptions({
  queryKey: ["get-featured-stories"],
  queryFn: async () =>
    await makeGqlRequest({ operation: GetFeaturedItemsDocument }),
  select: (res) => res?.data?.featured_items as FeaturedItem[],
  staleTime: 1000 * 60 * 60 * 24, // 24 hours
});
