// Utils
import { makeGqlRequest } from "@/utils/requests";
import { queryOptions } from "@tanstack/react-query";

// Types
import { GetCatalogSelectsDocument } from "@/gql/types/__generated__/hasura/graphql";
import type { CatalogSelectsRecord } from "@/types/selectors";

export const getCatalogSelectsQueryOptions = queryOptions({
  queryKey: ["get-catalog-selects"],
  queryFn: async () =>
    await makeGqlRequest({ operation: GetCatalogSelectsDocument }),
  select: (res) =>
    res?.data?.catalog_selects?.filter(
      ({ track, release }) => track || release,
    ) as CatalogSelectsRecord[],
  staleTime: 1000 * 60 * 60 * 24, // 24 hours
});
