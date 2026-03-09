"use client";

// Components
import { NotificationsList } from "./NotificationsList";
import { Spinner } from "@/components/ui/Spinner";

// Hooks
import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useInView } from "react-intersection-observer";

// Utils
import {
  getNotifications,
  markNotificationsAsRead,
} from "@/utils/notifications";

// Constants
import { IS_PROD_ENV } from "@/constants/env";
import { NotificationTypeEnum } from "@catalogworks/notification-api-types/enum";

// Types
import type {
  NotificationDataType,
  NotificationPayload,
} from "@catalogworks/notification-api-types/api";
import type { Address } from "viem";
import { type FollowerIdToFollowId, getFollowIdsForUsers } from "@/utils/feed";
import type { UserFollowerNotificationData } from "@catalogworks/notification-api-types/utils";
import { getUserSubscriptionsByIds } from "@/utils/api/users";

const { FOLLOWER } = NotificationTypeEnum;

const ITEMS_PER_PAGE = 10;

type Notification = NotificationPayload<NotificationDataType>;

interface PaginatedNotificationsScrollerProps {
  initialNotifications: Notification[];
  userId: Address;
  jwt: string;
}

export const PaginatedNotificationsScroller = ({
  initialNotifications,
  userId,
  jwt,
}: PaginatedNotificationsScrollerProps) => {
  const [notifications, setNotifications] =
    useState<Notification[]>(initialNotifications);
  const [page, setPage] = useState(1); // start at page 1 since initial load is page 0
  const [hasMore, setHasMore] = useState(
    initialNotifications.length === ITEMS_PER_PAGE,
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [followerIdToFollowId, setFollowerIdToFollowId] =
    useState<FollowerIdToFollowId>({});

  const subscriptionsRef = useRef<Set<Address>>(new Set<Address>());
  const [subscriptions, setSubscriptions] = useState<Set<Address>>(new Set());

  const followerIdToFollowIdRef = useRef<FollowerIdToFollowId>({});
  const [loadingFollowers, setLoadingFollowers] = useState<Address[] | null>(
    null,
  );

  const { inView, ref } = useInView({ threshold: 0 }); // intersection observer for infinite scroll

  // memoize filtered notifications
  const { unread, read } = useMemo(
    () => ({
      unread: notifications.filter(({ readAt }) => !readAt),
      read: notifications.filter(({ readAt }) => readAt),
    }),
    [notifications],
  );

  // mark unread notifications as read whenever they're present
  useEffect(() => {
    if (!unread.length) return;

    const markAsRead = async () => {
      try {
        markNotificationsAsRead(
          unread.map(({ id }) => id),
          userId,
          jwt,
        );
      } catch (error) {
        !IS_PROD_ENV &&
          console.error("Error marking notifications as read:", error);
      }
    };

    markAsRead();
  }, [unread, userId, jwt]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return; // guard against concurrent loads or when no more data

    setIsLoadingMore(true);

    try {
      const { notifications: newNotifications, totalCount } =
        await getNotifications({ userId, jwt, limit: ITEMS_PER_PAGE, page });

      // check if we've fetched all available notifications
      const totalLoadedAfterThisPage =
        page * ITEMS_PER_PAGE + initialNotifications.length;
      const hasFetchedAll =
        totalLoadedAfterThisPage >= totalCount || !newNotifications.length;

      if (hasFetchedAll) setHasMore(false);

      // only update state if we received new notifications
      if (newNotifications.length) {
        setNotifications((prev) => [...prev, ...newNotifications]);
        setPage((prevPage) => prevPage + 1);
      }
    } catch (error) {
      !IS_PROD_ENV && console.error("Error loading more notifications:", error);
      setHasMore(true); // allow retrying
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, hasMore, page, userId, jwt, initialNotifications.length]);

  useEffect(() => {
    // fetch next page of notifications when scrolled to bottom & more exist
    if (inView && hasMore && !isLoadingMore) loadMore();
  }, [inView, loadMore, hasMore, isLoadingMore]);

  // Fetch followIds to populate follow back buttons in notifications
  useEffect(() => {
    const followerIds: Address[] = [];
    for (const notification of notifications) {
      if (notification.type === FOLLOWER) {
        const followNotification =
          notification as NotificationPayload<UserFollowerNotificationData>;
        const followerId = followNotification.data.followerId as Address;
        if (!(followerId in followerIdToFollowIdRef.current)) {
          followerIds.push(followNotification.data.followerId as Address);
        }
      }
    }
    if (followerIds.length === 0) {
      return;
    }
    // track what followers we're currently loading
    setLoadingFollowers(followerIds);

    // fetch subscriptions
    getUserSubscriptionsByIds(userId, followerIds).then(
      ({ subscribers, creators }) => {
        const allSubscribers = new Set(subscriptionsRef.current);

        followerIds.forEach((followerId) => {
          if (!creators.has(followerId)) {
            // consider non-creators as being "subscribed", so we don't show "join mailing list"
            subscriptionsRef.current.add(followerId);
            allSubscribers.add(followerId);
          }
        });

        // add fetched subscribers to all subscriptions set
        subscribers.forEach((r) => {
          subscriptionsRef.current.add(r);
          allSubscribers.add(r);
        });
        setSubscriptions(allSubscribers);
      },
    );

    getFollowIdsForUsers(userId, followerIds).then((res) => {
      const full = {
        ...followerIdToFollowIdRef.current,
        ...res,
      };
      for (const followerId of followerIds) {
        if (!(followerId in full)) {
          // logged in user is currently not following this user
          full[followerId] = null;
        }
      }
      setFollowerIdToFollowId(full);
      setLoadingFollowers([]);
      followerIdToFollowIdRef.current = full;
    });
  }, [notifications, userId]);

  return (
    <>
      {!!unread.length && (
        <NotificationsList
          subscriptions={subscriptions}
          loadingFollowers={loadingFollowers}
          followerIdToFollowId={followerIdToFollowId}
          notifications={unread}
          isUnread
        />
      )}
      {!!read.length && (
        <NotificationsList
          subscriptions={subscriptions}
          loadingFollowers={loadingFollowers}
          followerIdToFollowId={followerIdToFollowId}
          notifications={read}
        />
      )}
      <div ref={ref} className="flex h-20 items-center justify-center">
        {isLoadingMore && <Spinner />}
      </div>
    </>
  );
};
