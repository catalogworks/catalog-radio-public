// Components
import { FollowButton } from "@/components/Buttons/FollowButton";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  NotificationAvatar,
  NotificationContainer,
  NotificationDetails,
  NotificationLeft,
  NotificationText,
  NotificationUser,
} from "../Notification";

// Types
import type {
  NotificationPayload,
  UserFollowerNotificationData,
} from "@catalogworks/notification-api-types/api";
import type { Address } from "viem";
import type { UUID } from "@/types/misc";
import type { FollowerIdToFollowId } from "@/utils/feed";

// Hooks
import { useEffect, useState } from "react";

// Constants
import { NOTIFICATIONS_LIST } from "@/constants/mixpanel";

type FollowNotificationProps = {
  notification: NotificationPayload<UserFollowerNotificationData>;
  isUnread?: boolean;
  followerIdToFollowId: FollowerIdToFollowId;
  loadingFollowers: Address[] | null;
  subscriptions: Set<Address>;
};

const FollowButtonSkeleton = () => (
  <Skeleton className="w-[84px] h-[36px] rounded-xl" />
);

export const Follow = ({
  loadingFollowers,
  followerIdToFollowId,
  notification,
  isUnread = false,
  subscriptions,
}: FollowNotificationProps) => {
  const {
    data: {
      followerId,
      followerName,
      followerHandle,
      followerAvatarURI,
      followedAt,
    },
  } = notification;
  const href = `/${followerHandle}`;

  const [followId, setFollowId] = useState<UUID | undefined>(
    followerIdToFollowId[followerId as Address] ?? undefined,
  );

  useEffect(() => {
    setFollowId(followerIdToFollowId[followerId as Address] ?? undefined);
  }, [followerIdToFollowId]);

  const isLoading =
    !loadingFollowers || loadingFollowers.includes(followerId as Address);

  return (
    <NotificationContainer>
      <NotificationLeft isUnread={isUnread}>
        <NotificationAvatar
          href={href}
          userId={followerId as Address}
          username={followerName}
          avatarUri={followerAvatarURI}
        />
        <NotificationText>
          <NotificationUser href={href} name={followerName} />
          <NotificationDetails text="Followed you" timestamp={followedAt} />
        </NotificationText>
      </NotificationLeft>
      <div className="ml-auto">
        {isLoading ? (
          <FollowButtonSkeleton />
        ) : (
          <FollowButton
            followText="Follow back"
            following={{
              id: followerId as Address,
              name: followerName,
              handle: followerHandle,
            }}
            followId={followId}
            location={NOTIFICATIONS_LIST}
            className="w-full"
            isSubscribed={subscriptions.has(followerId as Address)}
          />
        )}
      </div>
    </NotificationContainer>
  );
};
