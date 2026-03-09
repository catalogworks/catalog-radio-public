"use client";

// Components
import { Text, Heading } from "@/components/ui/Typography";
import { Skeleton } from "@/components/ui/Skeleton";

// Hooks
import { useUser } from "@/store/UserContext";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

// Types
import type { Address } from "viem";

// Utils
import { getUserSettingsCreatorStatsQueryOptions } from "@/utils/queries/users";
import { formatCrcSalesToUsd } from "@/utils/strings";

export const CreatorStats = () => {
  const { userId, jwt } = useUser();

  const { data, isLoading } = useQuery(
    getUserSettingsCreatorStatsQueryOptions(userId as Address, jwt),
  );

  const stats = useMemo(() => {
    if (!data) {
      return null;
    }

    let crAlbumForArtist =
      data.cr_contracts[0]?.crc[0]?.cr_album_purchaseds_aggregate?.aggregate
        ?.sum?.value_received_by_artist ?? 0;
    let crAlbumForReferral =
      data.cr_contracts[0]?.crc[0]?.cr_album_purchaseds_aggregate?.aggregate
        ?.sum?.value_received_by_referral0 ?? 0;

    let crTokenForArtist =
      data.cr_contracts[0]?.crc[0]?.cr_token_purchaseds_aggregate?.aggregate
        ?.sum?.value_received_by_artist ?? 0;
    let crTokenForReferral =
      data.cr_contracts[0]?.crc[0]?.cr_token_purchaseds_aggregate?.aggregate
        ?.sum?.value_received_by_referral0 ?? 0;

    const formattedArtistSales = formatCrcSalesToUsd(
      crAlbumForArtist + crTokenForArtist,
    ).formattedSales;
    const formattedReferralSales = formatCrcSalesToUsd(
      crAlbumForReferral + crTokenForReferral,
    ).formattedSales;
    return {
      value_received_by_artist: formattedArtistSales,
      value_received_by_referral0: formattedReferralSales,
    };
  }, [data]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-4">
        <div className="flex flex-col gap-2 bg-card px-4 py-5 rounded-lg flex-1">
          <Text variant="caption">Sales through referrals</Text>
          {isLoading ? (
            <Skeleton className="w-16 h-8 rounded-xl" />
          ) : (
            <Heading as="h2">{stats?.value_received_by_artist}</Heading>
          )}
        </div>
        <div className="flex flex-col gap-2 bg-card px-4 py-5 rounded-lg flex-1">
          <Text variant="caption">Shared with fans</Text>
          {isLoading ? (
            <Skeleton className="w-16 h-8 rounded-xl" />
          ) : (
            <Heading as="h2">{stats?.value_received_by_referral0}</Heading>
          )}
        </div>
      </div>
    </div>
  );
};
