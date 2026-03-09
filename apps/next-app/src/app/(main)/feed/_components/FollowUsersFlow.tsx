// Components
import { CreatorCard } from "@/components/Creator/CreatorCard";
import { FollowUsersHeader } from "./FollowUsersHeader";
import { FollowUsersSkeleton } from "./FollowUsersSkeleton";

// Hooks
import { useCallback, useEffect, useState } from "react";
import { useUser } from "@/store/UserContext";

// Utils
import { getMostActiveCreators } from "@/utils/api/feed";
import { getChainIdForEnv } from "@/utils/chains";
import { toast } from "sonner";
import { getUserSubscriptionsByIds } from "@/utils/api/users";

// Types
import { type Address, zeroAddress } from "viem";
import type { TopCreator } from "@/types/feed";

export const FollowUsersFlow = ({
  initialFollowers,
  onContinue,
}: { initialFollowers: Address[]; onContinue: () => void }) => {
  const [following, setFollowing] = useState<Address[]>(initialFollowers);

  const [loading, setLoading] = useState(true);

  const [subscriptions, setSubscriptions] = useState<Set<Address>>(new Set());

  const { userId, session } = useUser();
  const [activeCreators, setActiveCreators] = useState<TopCreator[] | null>(
    null,
  );

  useEffect(() => {
    if (!session) setFollowing([]);
  }, [session]);

  // Fetches the most active creators on load
  useEffect(() => {
    const now = new Date();
    const oneHundredTwentyDaysAgo = new Date(now.setDate(now.getDate() - 120));
    const timePeriod = oneHundredTwentyDaysAgo.toISOString();
    getMostActiveCreators({
      userId: userId || zeroAddress,
      limit: 48,
      timePeriod,
      chainId: getChainIdForEnv(),
    })
      .then((r) => {
        if (userId) {
          getUserSubscriptionsByIds(
            userId as Address,
            r.map((x) => x.id as Address),
          ).then((x) => setSubscriptions(x.subscribers));
        }
        setActiveCreators(r);
        setLoading(false);
      })
      .catch((e) => {
        toast.error(
          "We're having trouble loading accounts to follow, please refresh",
        );
      });
  }, [userId]);

  // Upon following/unfollowing, updates the list of followers, tracking completion of the flow
  const onFollowToggled = useCallback(
    (followingId: Address, isFollowing: boolean) => {
      if (following.includes(followingId) && !isFollowing) {
        setFollowing(following.filter((x) => x !== followingId));
      } else if (!following.includes(followingId) && isFollowing) {
        setFollowing([...following, followingId]);
      }
    },
    [following],
  );

  return (
    <div data-nosnippet className="mx-auto w-full text-foreground">
      <div className="flex w-full justify-center">
        <div className="flex w-full flex-col gap-8">
          <FollowUsersHeader following={following} onContinue={onContinue} />
          <div className="mx-auto grid w-full grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 md:grid-cols-6">
            {loading ? (
              <FollowUsersSkeleton />
            ) : (
              activeCreators
                ?.filter((creator) => creator.picture_uri)
                .slice(0, 48)
                .map((creator) => (
                  <div key={creator.id}>
                    <CreatorCard
                      isSubscribed={subscriptions.has(creator.id)}
                      userId={userId}
                      creator={creator}
                      onFollowToggled={onFollowToggled}
                      className="w-full rounded-4xl p-3"
                    />
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
