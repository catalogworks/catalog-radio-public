// Utils
import { getFollowerIdsForUser, getPaginatedFollowingFeed } from "@/utils/feed";
import { captureException, setContext } from "@sentry/nextjs";
import { getChainIdForEnv } from "@/utils/chains";
import { storeLastUsedCursorForFeed } from "@/utils/api/feed";

// Hooks
import { useEffect, useState, useCallback, useRef } from "react";
import { useUser } from "@/store/UserContext";

// Types
import type {
  FeedAlbumPurchase,
  FeedRelease,
  FeedTrack,
  FeedTrackPurchase,
  FeedResults,
  FeedCursor,
  FeedUser,
} from "@/types/feed";
import type { Address } from "viem";

// Constants
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import { FeedItemType, type FeedItem } from "@/types/feed";

export const MIN_FOLLOWER_COUNT = 3;

const PAGE_SIZE = 3;
const LOADING_STATE_DELAY = 300;
const VERY_OLD_TIMESTAMP = "1970-01-01T00:00:00Z";

/**
 * useFollowingFeed Hook
 *
 * This hook implements a chronological paginated infinite scroll for a social feed with multiple item types:
 *   - track purchase (of someone user follows)
 *   - album purchase (of someone user follows)
 *   - release (from some user follows)
 *
 * Approach:
 * 1. We maintain a buffer of all fetched items but only display those we're confident won't cause reordering.
 * 2. For each item type (albums, tokens, releases), we track:
 *    - The oldest timestamp seen so far as a cursor for pagination
 *    - Whether there are more items of that type to fetch
 * 3. We calculate a "safe cutoff timestamp" which is the newest of the oldest timestamps across all active item types.
 * 4. Only items that are "newer" than this safe cutoff are displayed, ensuring that future pagination won't break chronological ordering.
 * 5. When all item types are exhausted (no more data), we display all remaining items.
 * 6. To handle items with identical timestamps, we assign sequential IDs as a tiebreaker.
 */

export const useFollowingFeed = () => {
  const { userId, setHasNewFeedActivity } = useUser();

  // State
  const [followerIds, setFollowerIds] = useState<Address[] | null>(null);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [allFetchedItems, setAllFetchedItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Refs for pagination and state tracking
  const loadingRef = useRef(false);
  const seenItemsRef = useRef(new Set<string>());
  const sequenceCounterRef = useRef(0);
  const initialFetchDone = useRef(false);
  const isFirstQuery = useRef(true);

  // Cursor refs
  const cursors = useRef({
    album: null as string | null,
    token: null as string | null,
    release: null as string | null,
  });

  // Has more refs
  const hasMoreItems = useRef({ albums: true, tokens: true, releases: true });

  // Fetch follower IDs when userId changes
  useEffect(() => {
    if (userId && !followerIds && !loadingRef.current) {
      loadingRef.current = true;
      setLoading(true);

      getFollowerIdsForUser(userId)
        .then((ids) => {
          setFollowerIds(ids);
          setLoading(false);
          loadingRef.current = false;
        })
        .catch((error) => {
          captureException(error);
          setContext("getFollowerIds", { userId });
          setLoading(false);
          setError("Error while loading following list");
          loadingRef.current = false;
        });
    }
  }, [userId, followerIds]);

  const refreshFollowers = () => setFollowerIds(null);

  const initializeCursors = () => {
    const now = new Date().toISOString();
    cursors.current = { album: now, token: now, release: now };
    isFirstQuery.current = true;
  };

  // Sort function that ensures chronological ordering with sequence as tiebreaker
  const stableChronologicalSort = (a: FeedItem, b: FeedItem) => {
    const timestampDiff =
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();

    // If timestamps are more than 1 second apart, sort by timestamp
    if (Math.abs(timestampDiff) > 1000) {
      return timestampDiff;
    }

    // For items with very close timestamps, use sequence ID to maintain order
    return a.sequenceId - b.sequenceId;
  };

  // Process the API results
  const processResults = useCallback(
    (result: FeedResults) => {
      const {
        cr_album_purchased: albums = [],
        cr_token_purchased: tokens = [],
        releases = [],
      } = result;

      let gotAnyResults = false;

      // Process album purchases
      const albumItems: FeedItem[] = albums.map((album: FeedAlbumPurchase) => ({
        type: FeedItemType.Purchase,
        timestamp: album.purchased_at_timestamp,
        user: album.recipient_user as FeedUser,
        release: album.cr_album.releases?.release as FeedRelease,
        id: `${album.cr_album?.releases?.release?.id}_${album.purchased_at_timestamp}_${album.recipient_user?.id}`,
        sequenceId: sequenceCounterRef.current++,
      }));

      const oldestTimestampsByType = {
        albums: null,
        tokens: null,
        releases: null,
      };

      if (albums.length > 0) {
        gotAnyResults = true;
        hasMoreItems.current.albums = albums.length >= PAGE_SIZE;

        const oldestAlbum = albums[albums.length - 1];
        oldestTimestampsByType.albums = oldestAlbum.purchased_at_timestamp;
        cursors.current.album = oldestAlbum.purchased_at_timestamp;
      } else {
        hasMoreItems.current.albums = false;
      }

      // Process token purchases
      const tokenItems: FeedItem[] = tokens.map((token: FeedTrackPurchase) => ({
        type: FeedItemType.Purchase,
        timestamp: token.purchased_at_timestamp,
        user: token.recipient_user as FeedUser,
        track: token.cr_token.track as FeedTrack,
        id: `${token.cr_token.track?.id}_${token.purchased_at_timestamp}_${token.recipient_user.id}`,
        sequenceId: sequenceCounterRef.current++,
      }));

      if (tokens.length > 0) {
        gotAnyResults = true;
        hasMoreItems.current.tokens = tokens.length >= PAGE_SIZE;

        const oldestToken = tokens[tokens.length - 1];
        oldestTimestampsByType.tokens = oldestToken.purchased_at_timestamp;
        cursors.current.token = oldestToken.purchased_at_timestamp;
      } else {
        hasMoreItems.current.tokens = false;
      }

      // Process new releases
      const releaseItems: FeedItem[] = releases.map((release) => ({
        type: FeedItemType.Release,
        timestamp: release.publish_date,
        user: release.creator.is_label
          ? ((release.release_collaborators.find(
              (x) => x.type === Collaborator_Types_Enum.Artist,
            )?.user || release.creator) as FeedUser)
          : (release.creator as FeedUser),
        release,
        id: release.id,
        sequenceId: sequenceCounterRef.current++,
      }));

      if (releases.length > 0) {
        gotAnyResults = true;
        hasMoreItems.current.releases = releases.length >= PAGE_SIZE;

        const oldestRelease = releases[releases.length - 1];
        oldestTimestampsByType.releases = oldestRelease.publish_date;
        cursors.current.release = oldestRelease.publish_date;
      } else {
        hasMoreItems.current.releases = false;
      }

      // Combine all new items
      const allNewItems = [...albumItems, ...tokenItems, ...releaseItems];

      // Filter out duplicates
      const uniqueNewItems = allNewItems.filter((item) => {
        if (seenItemsRef.current.has(item.id)) {
          return false;
        }
        seenItemsRef.current.add(item.id);
        return true;
      });

      const updatedAllFetchedItems = [...allFetchedItems, ...uniqueNewItems];

      // Determine if there are more items to fetch in any category
      const hasMoreOverall =
        hasMoreItems.current.albums ||
        hasMoreItems.current.tokens ||
        hasMoreItems.current.releases;

      return {
        uniqueNewItems,
        gotAnyResults,
        hasMoreOverall,
        updatedAllFetchedItems,
        oldestTimestampsByType,
      };
    },
    [allFetchedItems],
  );

  // Fetch feed items from the API
  const fetchFeedItems = useCallback(
    async (pageSize = PAGE_SIZE) => {
      // Early return conditions
      if (!userId || !followerIds) return false;

      const noMoreItems =
        !hasMoreItems.current.albums &&
        !hasMoreItems.current.tokens &&
        !hasMoreItems.current.releases;

      if (noMoreItems) return false;

      // Initialize cursors if needed
      if (
        !cursors.current.album ||
        !cursors.current.token ||
        !cursors.current.release
      ) {
        initializeCursors();
      }

      setLoading(true);

      try {
        const result = await getPaginatedFollowingFeed({
          chainId: getChainIdForEnv(),
          userId,
          followerIds,
          albumCursor: cursors.current.album as string,
          tokenCursor: cursors.current.token as string,
          releaseCursor: cursors.current.release as string,
          pageSize,
        });

        if (isFirstQuery.current) {
          const cursorsToStore: Partial<FeedCursor> = {
            albumCursor: result.cr_album_purchased[0]?.purchased_at_timestamp,
            tokenCursor: result.cr_token_purchased[0]?.purchased_at_timestamp,
            releaseCursor: result.releases[0]?.publish_date,
          };
          storeLastUsedCursorForFeed(userId, cursorsToStore);
          setHasNewFeedActivity(false);
          isFirstQuery.current = false;
        }

        const {
          uniqueNewItems,
          hasMoreOverall,
          updatedAllFetchedItems,
          oldestTimestampsByType,
        } = processResults(result);

        // Update all fetched items
        setAllFetchedItems(updatedAllFetchedItems);

        // Compute "safe" timestamp threshold for including items
        let safeCutoffTimestamp: string;

        if (noMoreItems) {
          safeCutoffTimestamp = VERY_OLD_TIMESTAMP;
        } else {
          const oldestActiveTimestamps: string[] = [];

          if (hasMoreItems.current.albums && oldestTimestampsByType.albums) {
            oldestActiveTimestamps.push(oldestTimestampsByType.albums);
          }

          if (hasMoreItems.current.tokens && oldestTimestampsByType.tokens) {
            oldestActiveTimestamps.push(oldestTimestampsByType.tokens);
          }

          if (
            hasMoreItems.current.releases &&
            oldestTimestampsByType.releases
          ) {
            oldestActiveTimestamps.push(oldestTimestampsByType.releases);
          }

          if (oldestActiveTimestamps.length > 0) {
            // Get the newest of the oldest timestamps of each item type (i.e. the "safe" cutoff)
            safeCutoffTimestamp = oldestActiveTimestamps.reduce((a, b) =>
              new Date(a).getTime() > new Date(b).getTime() ? a : b,
            );
          } else {
            safeCutoffTimestamp = VERY_OLD_TIMESTAMP;
          }
        }

        // Filter to items newer than the safe cutoff
        // Note: this prevents re-orderings when loading the subsequent pages
        const safeItems = updatedAllFetchedItems.filter(
          (item) =>
            safeCutoffTimestamp === VERY_OLD_TIMESTAMP ||
            new Date(item.timestamp).getTime() >=
              new Date(safeCutoffTimestamp).getTime(),
        );

        // Update the feed with sorted items
        setFeed(safeItems.sort(stableChronologicalSort));
        setHasMore(hasMoreOverall);

        return uniqueNewItems.length > 0;
      } catch (error) {
        captureException(error);
        console.error("Error fetching feed:", error);
        setError("Error while loading feed");
        return false;
      } finally {
        // Delay loading state change to prevent UI flicker
        setTimeout(() => {
          setLoading(false);
          loadingRef.current = false;
        }, LOADING_STATE_DELAY);
      }
    },
    [followerIds, allFetchedItems, processResults],
  );

  const reset = () => {
    // Reset state
    setFeed([]);
    setAllFetchedItems([]);
    setHasMore(true);
    setLoading(false);
    setFollowerIds(null);

    // Reset refs
    loadingRef.current = false;
    seenItemsRef.current = new Set();
    sequenceCounterRef.current = 0;
    initialFetchDone.current = false;

    // Reset cursors
    cursors.current = {
      album: null,
      token: null,
      release: null,
    };

    // Reset has more flags
    hasMoreItems.current = {
      albums: true,
      tokens: true,
      releases: true,
    };
  };

  // Initial fetch when follower IDs are available
  useEffect(() => {
    const shouldFetch =
      followerIds &&
      followerIds.length >= MIN_FOLLOWER_COUNT &&
      !initialFetchDone.current &&
      !loadingRef.current;

    if (shouldFetch) {
      initialFetchDone.current = true;
      initializeCursors();
      loadingRef.current = true;
      fetchFeedItems();
    }
  }, [followerIds, fetchFeedItems]);

  // Load more items function for infinite scroll
  const loadMore = useCallback(
    async (pageSize = PAGE_SIZE) => {
      if (
        !initialFetchDone.current ||
        loadingRef.current ||
        !hasMore ||
        error
      ) {
        return false;
      }

      loadingRef.current = true;
      return fetchFeedItems(pageSize);
    },
    [hasMore, fetchFeedItems, error],
  );

  // Reset all state when user ID changes
  useEffect(() => {
    if (!loadingRef.current) {
      reset();
    }
  }, [userId]);

  return {
    feed,
    loadMore,
    loading,
    hasMore,
    followerIds,
    refreshFollowers,
    error,
  };
};
