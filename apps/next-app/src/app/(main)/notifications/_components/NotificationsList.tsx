// Components
import { AddedToRecord } from "./notifications/AddedToRecord";
import { Purchase } from "./notifications/Purchase";
import { Follow } from "./notifications/Follow";
import { Headers } from "./Headers";

// Types
import type {
  NotificationDataType,
  NotificationPayload,
  CollaboratorNotificationData,
  PurchaseNotificationData,
  UserFollowerNotificationData,
} from "@catalogworks/notification-api-types/api";
import type { FollowerIdToFollowId } from "@/utils/feed";
import type { Address } from "viem";

// Constants
import { NotificationTypeEnum } from "@catalogworks/notification-api-types/enum";
const { FOLLOWER, PURCHASE_RECEIVED, NEW_SPLIT_RECIPIENT } =
  NotificationTypeEnum;

const renderNotification = ({
  notification,
  isUnread = false,
  followerIdToFollowId,
  loadingFollowers,
  subscriptions,
}: {
  loadingFollowers: Address[] | null;
  followerIdToFollowId: FollowerIdToFollowId;
  notification: NotificationPayload<NotificationDataType>;
  isUnread?: boolean;
  subscriptions: Set<Address>;
}) => {
  switch (notification.type) {
    case FOLLOWER:
      return (
        <Follow
          key={notification.id}
          loadingFollowers={loadingFollowers}
          notification={
            notification as NotificationPayload<UserFollowerNotificationData>
          }
          followerIdToFollowId={followerIdToFollowId}
          isUnread={isUnread}
          subscriptions={subscriptions}
        />
      );
    case PURCHASE_RECEIVED:
      return (
        <Purchase
          key={notification.id}
          notification={
            notification as NotificationPayload<PurchaseNotificationData>
          }
          isUnread={isUnread}
        />
      );
    case NEW_SPLIT_RECIPIENT:
      return (
        <AddedToRecord
          key={notification.id}
          notification={
            notification as NotificationPayload<CollaboratorNotificationData>
          }
          isUnread={isUnread}
        />
      );
    default:
      return null;
  }
};

export const NotificationsList = ({
  loadingFollowers,
  notifications,
  isUnread,
  followerIdToFollowId,
  subscriptions,
}: {
  loadingFollowers: Address[] | null;
  followerIdToFollowId: FollowerIdToFollowId;
  subscriptions: Set<Address>;
  notifications: NotificationPayload<NotificationDataType>[];
  isUnread?: boolean;
}) => (
  <>
    <Headers text={isUnread ? "New" : "Older"} dim={!isUnread} />
    <div className="flex flex-col">
      {notifications.map((notification) =>
        renderNotification({
          notification,
          isUnread,
          followerIdToFollowId,
          loadingFollowers,
          subscriptions,
        }),
      )}
    </div>
  </>
);
