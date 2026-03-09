// Utils
import {
  getUserContext,
  getUserEmailSubscribers,
  getUserEmailSubscriptions,
  getUserSettingsCreatorStats,
  getUserSettingsListenerStats,
} from "@/utils/api/users";
import { queryOptions } from "@tanstack/react-query";

// Types
import type { Address } from "viem";

/**
 * React query options for fetching the authenticated users's context.
 *
 * @param userId - The user's address. Query is disabled if not provided.
 * @param jwt - The user's JWT. Query is disabled if not provided.
 * @returns QueryOptions object for usage with useQuery / prefetchQuery
 */

export const getUserDataQueryOptions = (
  userId: Address | undefined,
  jwt: string | undefined,
) =>
  queryOptions({
    queryKey: ["get-user-data", userId, jwt],
    // biome-ignore lint/style/noNonNullAssertion: function does not execute if userId or jwt are undefined
    queryFn: async () => await getUserContext(userId!, jwt!),
    enabled: !!userId && !!jwt,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

export const getUserSettingsListenerStatsQueryOptions = (
  userId: Address | undefined,
  jwt: string | undefined,
) =>
  queryOptions({
    queryKey: ["get-user-settings-listener-stats-data", userId, jwt],
    // biome-ignore lint/style/noNonNullAssertion: function does not execute if userId or jwt are undefined
    queryFn: async () => await getUserSettingsListenerStats(userId!, jwt!),
    enabled: !!userId && !!jwt,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

export const getUserSettingsCreatorStatsQueryOptions = (
  userId: Address | undefined,
  jwt: string | undefined,
) =>
  queryOptions({
    queryKey: ["get-user-settings-creator-stats-data", userId, jwt],
    // biome-ignore lint/style/noNonNullAssertion: function does not execute if userId or jwt are undefined
    queryFn: async () => await getUserSettingsCreatorStats(userId!, jwt!),
    enabled: !!userId && !!jwt,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

export const getUserEmailSubscriptionsQueryOptions = (
  userId: Address | undefined,
  jwt: string | undefined,
) =>
  queryOptions({
    queryKey: ["get-user-email-subscriptions", userId, jwt],
    // biome-ignore lint/style/noNonNullAssertion: function does not execute if userId or jwt are undefined
    queryFn: async () => await getUserEmailSubscriptions(userId!, jwt!),
    enabled: !!userId && !!jwt,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

export const getUserEmailSubscribersQueryOptions = (
  userId: Address | undefined,
  jwt: string | undefined,
) =>
  queryOptions({
    queryKey: ["get-user-email-subscribers", userId, jwt],
    // biome-ignore lint/style/noNonNullAssertion: function does not execute if userId or jwt are undefined
    queryFn: async () => await getUserEmailSubscribers(userId!, { jwt: jwt! }),
    enabled: !!userId && !!jwt,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
