"use client";

// Components
import { Text } from "@/components/ui/Typography";
import { FeedItemSkeleton } from "./FeedItem/FeedItemSkeleton";
import { FollowUsersFlow } from "./FollowUsersFlow";
import { EndOfFeedText } from "./EndOfFeedText";
import { FeedErrorText } from "./FeedErrorText";
import { FeedItem } from "./FeedItem/FeedItem";

// Hooks
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import { useTodayEarlierPartition } from "@/hooks/useTodayEarlierPartition";

// Utils
import { cn } from "@/utils/tailwind";
import { createQueueForFeed } from "@/utils/feed";

// Types
import type { FeedItem as FeedEvent } from "@/types/feed";
import type { Address } from "viem";

interface FeedListProps {
  followerIds: Address[] | null;
  feed: FeedEvent[];
  loading: boolean;
  hasMore: boolean;
  error: string | null;
  showFollowUsersFlow: boolean;
  refreshFollowers: () => void;
  loadMore: () => void;
}
export const FeedList = ({
  followerIds,
  feed,
  loading,
  hasMore,
  error,
  showFollowUsersFlow,
  loadMore,
  refreshFollowers,
}: FeedListProps) => {
  // Refs for the scrollable container and the sentinel element
  const { inView, ref } = useInView();

  const queue = createQueueForFeed(feed);

  const [initialLoadComplete, setInitialLoadComplete] = useState(false);

  useEffect(() => {
    setInitialLoadComplete(feed.length > 0);
  }, [feed]);

  const { todaysItems, earlierItems } =
    useTodayEarlierPartition<FeedEvent>(feed);

  useEffect(() => {
    if (inView && !loading && hasMore) loadMore();
  }, [inView, loading, hasMore, loadMore]);

  if (showFollowUsersFlow) {
    return (
      <FollowUsersFlow
        onContinue={refreshFollowers}
        initialFollowers={followerIds || []}
      />
    );
  }

  return (
    <div className="flex h-full w-full flex-1 flex-col gap-4">
      {(!initialLoadComplete || todaysItems.length > 0) && (
        <Text variant="smallHeading">Today</Text>
      )}
      {todaysItems.map((item) => (
        <FeedItem key={item.id} item={item} queue={queue} />
      ))}
      {earlierItems.length > 0 && (
        <Text
          className={cn(todaysItems.length > 0 && "mt-5")}
          variant="smallHeading"
        >
          Earlier
        </Text>
      )}
      {earlierItems.map((item) => (
        <FeedItem key={item.id} item={item} queue={queue} />
      ))}
      {error ? (
        <FeedErrorText />
      ) : hasMore ? (
        <FeedItemSkeleton skeletonRef={ref} />
      ) : (
        <EndOfFeedText />
      )}
    </div>
  );
};
