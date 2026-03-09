"use client";

// Components
import { StickySidebar } from "@/app/(main)/(home)/_components/RightColumn/StickySidebar";
import { RecentlyPlayed } from "@/app/(main)/(home)/_components/RightColumn/RecentlyPlayed";
import { Collection } from "@/app/(main)/(home)/_components/RightColumn/Collection";
import { FeedList } from "./_components/FeedList";

// Hooks
import { MIN_FOLLOWER_COUNT, useFollowingFeed } from "@/hooks/useFollowingFeed";
import { useUser } from "@/store/UserContext";

const Feed = () => {
  const {
    feed,
    error,
    loading,
    hasMore,
    followerIds,
    loadMore,
    refreshFollowers,
  } = useFollowingFeed();

  const { session } = useUser();

  const showFollowUsersFlow = Boolean(
    !session ||
      (!loading && followerIds && followerIds.length < MIN_FOLLOWER_COUNT),
  );

  return (
    <div className="flex justify-between gap-10 max-sm:px-4 lg:gap-12">
      <FeedList
        error={error}
        showFollowUsersFlow={showFollowUsersFlow}
        feed={feed}
        loading={loading}
        hasMore={hasMore}
        followerIds={followerIds}
        loadMore={loadMore}
        refreshFollowers={refreshFollowers}
      />
      {!showFollowUsersFlow && (
        <StickySidebar className="w-100" loading={!feed.length}>
          <Collection />
          <RecentlyPlayed />
        </StickySidebar>
      )}
    </div>
  );
};

export default Feed;
