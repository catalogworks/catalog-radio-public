// Constants
import {
  GetFollowerIdsDocument,
  GetFeedByUserIdDocument,
  GetNewFeedActivityByUserIdDocument,
  GetFollowIdsForUsersDocument,
} from "@/gql/types/__generated__/hasura/graphql";

// Utils
import { makeGqlRequest } from "./requests";
import { getChainIdForEnv } from "./chains";
import { processQueueableItem } from "./musicPlayer";

// Types
import {
  type FeedAlbumPurchase,
  type FeedTrackPurchase,
  type FeedResults,
  type FeedCursor,
  type FeedItem as FeedEvent,
  FeedItemType,
} from "@/types/feed";
import type { PlayableTrack, QueueableItem } from "@/types/selectors";
import type { UUID } from "@/types/misc";
import type { Address } from "viem";

export const getFollowerIdsForUser = async (userId: Address) => {
  const res = await makeGqlRequest({
    operation: GetFollowerIdsDocument,
    vars: { userId },
  });
  return (
    res.data?.users_by_pk?.following.map((x) => x.following.id as Address) || []
  );
};

export type FollowerIdToFollowId = { [key: Address]: UUID | null };

export const getFollowIdsForUsers = async (
  followerId: Address,
  followingIds: Address[],
): Promise<FollowerIdToFollowId> => {
  const res = await makeGqlRequest({
    operation: GetFollowIdsForUsersDocument,
    vars: { followerId, followingIds },
  });

  const followerIdToFollowId: FollowerIdToFollowId = {};
  for (const follow of res.data?.follows || []) {
    followerIdToFollowId[follow.following_id as Address] = follow.id;
  }
  return followerIdToFollowId;
};

export const getPaginatedFollowingFeed = async ({
  userId,
  followerIds,
  albumCursor,
  tokenCursor,
  releaseCursor,
  chainId,
  pageSize = 20,
}: {
  albumCursor: string;
  releaseCursor: string;
  tokenCursor: string;
  userId: Address;
  followerIds: Address[];
  pageSize?: number;
  chainId: number;
}): Promise<FeedResults> => {
  // include the userId in the followerIds to ensure we always get the user's own feed, while ensuring we don't have duplicates
  const inputIds = Array.from(new Set([userId, ...followerIds]));

  const res = await makeGqlRequest({
    operation: GetFeedByUserIdDocument,
    vars: {
      followerIds: inputIds,
      albumCursor,
      releaseCursor,
      tokenCursor,
      pageSize,
      chainId,
      chainIdSquidward: chainId,
    },
  });

  const albumPurchases: FeedAlbumPurchase[] = [];
  for (const album of res.data?.squidward_?.cr_album_purchased || []) {
    if (album.cr_album?.releases?.release && album.recipient_user) {
      const release = album.cr_album.releases.release;
      albumPurchases.push({
        cr_album: { releases: { release } },
        recipient_user: {
          ...album.recipient_user,
          id: album.recipient_user.id as Address,
        },
        purchased_at_timestamp: album.purchased_at_timestamp,
      });
    }
  }

  const trackPurchases: FeedTrackPurchase[] = [];
  for (const token of res.data?.squidward_?.cr_token_purchased || []) {
    if (token.cr_token?.track && token.recipient_user) {
      const track = token.cr_token.track;
      trackPurchases.push({
        cr_token: {
          track,
        },
        recipient_user: {
          ...token.recipient_user,
          id: token.recipient_user.id as Address,
        },
        purchased_at_timestamp: token.purchased_at_timestamp,
      });
    }
  }

  return {
    cr_token_purchased: trackPurchases,
    cr_album_purchased: albumPurchases,
    releases: res.data?.releases || [],
  };
};

export const hasNewFeedActivity = async (
  followerIds: string[],
  cursors: FeedCursor,
) => {
  const res = await makeGqlRequest({
    operation: GetNewFeedActivityByUserIdDocument,
    vars: {
      followerIds,
      albumCursor: cursors.albumCursor,
      releaseCursor: cursors.releaseCursor,
      tokenCursor: cursors.tokenCursor,
      chainId: getChainIdForEnv(),
      chainIdSquidward: getChainIdForEnv(),
    },
  });

  const hasNewReleases = (res.data?.newReleases.aggregate?.count || 0) > 0;
  const hasNewAlbumPurchases =
    (res.data?.squidward_?.albumPurchases.aggregate?.count || 0) > 0;
  const hasNewTokenPurchases =
    (res.data?.squidward_?.tokenPurchases.aggregate?.count || 0) > 0;

  return hasNewReleases || hasNewAlbumPurchases || hasNewTokenPurchases;
};

export const createQueueForFeed = (events: FeedEvent[]): PlayableTrack[] => {
  const queue: PlayableTrack[] = [];
  for (const event of events) {
    const { release, track } = event;
    queue.push(
      ...processQueueableItem(
        (release || track) as QueueableItem,
        event.type === FeedItemType.Purchase
          ? event.user.referral_code
          : undefined,
      ),
    );
  }
  return queue;
};
