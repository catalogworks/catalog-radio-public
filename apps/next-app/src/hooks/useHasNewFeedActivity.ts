// Hooks
import { useEffect, useState } from "react";

// Utils
import { getFollowerIdsForUser, hasNewFeedActivity } from "@/utils/feed";
import { captureException, setContext } from "@sentry/nextjs";
import { getLastUsedCursorsForFeed } from "@/utils/api/feed";

// Types
import type { Address } from "viem";

export const useHasNewFeedActivity = (userId: Address) => {
  const [hasNewActivity, setHasNewActivity] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!userId) return;
    setIsLoading(true);
    getFollowerIdsForUser(userId)
      .then(async (followerIds) => {
        const { results: cursors } = await getLastUsedCursorsForFeed(userId);
        if (cursors) {
          const hasActivity = await hasNewFeedActivity(followerIds, cursors);
          setHasNewActivity(hasActivity);
        }
        setIsLoading(false);
      })
      .catch((error) => {
        captureException(error);
        setContext("getFollowerIds", { userId });
        setIsLoading(false);
      });
  }, [userId]);

  return { isLoading, hasNewActivity, setHasNewActivity };
};
