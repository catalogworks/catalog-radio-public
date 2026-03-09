// Utils
import {
  type CollaboratorNotificationData,
  type PurchaseNotificationData,
  type ReleaseFollowerNotificationData,
  reduceNotificationPayloadData,
} from "@catalogworks/notification-api-types/utils";
import { captureException, setContext } from "@sentry/nextjs";

// Constants
import { IS_PROD_ENV } from "@/constants/env";
import { NotificationTypeEnum } from "@catalogworks/notification-api-types/enum";
const { FOLLOWER, PURCHASE_RECEIVED, NEW_SPLIT_RECIPIENT } =
  NotificationTypeEnum;

// Types
import type { NotificationPayload } from "@catalogworks/notification-api-types/api";
import type { Address } from "viem";

// Filter out notifications that are email-only (i.e. anything that isn't a follow, purchase, or added to a record)
export const FILTERED_TYPES = JSON.stringify(
  Object.values(NotificationTypeEnum).filter(
    (type) =>
      ![FOLLOWER, PURCHASE_RECEIVED, NEW_SPLIT_RECIPIENT].includes(type),
  ),
);

const ENDPOINT = `${process.env.NEXT_PUBLIC_NOTIFICATIONS_ENDPOINT}notifications/`;

export const getNotifications = async ({
  userId,
  jwt,
  limit = 10,
  page = 0,
}: {
  userId: Address;
  jwt: string;
  limit?: number;
  page?: number;
}) => {
  try {
    const url = new URL(`${userId}`, ENDPOINT);

    url.searchParams.append("filterEnv", IS_PROD_ENV ? "prod" : "dev");
    url.searchParams.append("filterTypes", FILTERED_TYPES);
    url.searchParams.append("filterDuplicateUserFollows", "true");
    url.searchParams.append("limit", limit.toString());
    url.searchParams.append("page", page.toString());

    const res = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt}`,
      },
      cache: "no-store",
    });

    if (!res.ok) throw new Error("Failed to fetch notifications");

    const { notifications, totalCount } = (await res.json()) as {
      notifications: NotificationPayload[];
      totalCount: number;
    };

    return { notifications, totalCount };
  } catch (error) {
    !IS_PROD_ENV && console.error("Failed to fetch notifications:", error);
    setContext("userId", { userId });
    captureException(error);
    throw error;
  }
};

export const markNotificationsAsRead = async (
  notificationIds: string[],
  userId: Address,
  jwt: string,
) => {
  try {
    const url = `${ENDPOINT}read/${userId}`;
    const res = await fetch(url, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify({ notificationIds }),
    });

    if (!res.ok) throw new Error("Failed to mark notifications as read");
  } catch (error) {
    setContext("userId", { userId });
    captureException(error);
    throw error;
  }
};

export const getRecordPath = (
  notification:
    | NotificationPayload<ReleaseFollowerNotificationData>
    | NotificationPayload<PurchaseNotificationData>
    | NotificationPayload<CollaboratorNotificationData>,
) => {
  const {
    data: {
      creatorHandle,
      recordType,
      releaseType,
      trackShortUrl,
      releaseShortUrl,
    },
  } = reduceNotificationPayloadData(notification);
  switch (recordType) {
    case "track":
      return releaseType === "Cosign"
        ? `/${creatorHandle}/track/${trackShortUrl}`
        : `/${creatorHandle}/release/${releaseShortUrl}/track/${trackShortUrl}`;
    default: // case "release":
      return `/${creatorHandle}/release/${releaseShortUrl}`;
  }
};
