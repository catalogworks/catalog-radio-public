// Types
import type { Address } from "viem";

// Utils
import { queryOptions } from "@tanstack/react-query";
import { getRecentlyReleasedCreators } from "@/utils/homepage";
import { getWhatPeopleAreListeningTo } from "@/utils/api/homepage";

/**
 * React query options for fetching recently released creators.
 *
 * @param userId - The user's address for filtering followers. Optional.
 * @returns QueryOptions object for usage with useQuery / prefetchQuery
 */

export const getRecentlyReleasedCreatorsQueryOptions = (userId?: Address) =>
  queryOptions({
    queryKey: ["recently-released-creators", userId],
    queryFn: async () => await getRecentlyReleasedCreators(userId),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

/**
 * React query options for fetching what people are listening to.
 *
 * @returns QueryOptions object for usage with useQuery / prefetchQuery
 */
export const getWhatPeopleAreListeningToQueryOptions = () =>
  queryOptions({
    queryKey: ["what-people-are-listening-to"],
    queryFn: async () => await getWhatPeopleAreListeningTo(),
    staleTime: 1000 * 15, // 15 seconds - matches the refetchInterval in the component
  });
