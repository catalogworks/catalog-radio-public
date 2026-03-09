// Components
import {
  NotificationArtwork,
  NotificationAvatar,
  NotificationContainer,
  NotificationDetails,
  NotificationLeft,
  NotificationText,
  NotificationUser,
} from "../Notification";

// Utils
import { reduceNotificationPayloadData } from "@catalogworks/notification-api-types/utils";
import { getOptimizedImageUrl } from "@/utils/images";
import { getRecordPath } from "@/utils/notifications";
import { getArweaveUri } from "@/utils/links";

// Types
import type {
  NotificationPayload,
  PurchaseNotificationData,
} from "@catalogworks/notification-api-types/api";
import type { Address } from "viem";

type PurchaseNotificationProps = {
  notification: NotificationPayload<PurchaseNotificationData>;
  isUnread?: boolean;
};

export const Purchase = ({
  notification,
  isUnread = false,
}: PurchaseNotificationProps) => {
  const {
    data: { buyerId, buyerName, buyerHandle, buyerAvatarURI, purchaseDate },
  } = notification;
  const {
    data: { title, artworkUri },
  } = reduceNotificationPayloadData(notification);
  const recordPath = getRecordPath(notification);
  const buyerHref = `/${buyerHandle}`;

  const artworkSrc = getOptimizedImageUrl({
    imageUri: getArweaveUri(artworkUri),
    options: { width: 100, height: 100 },
  });

  return (
    <NotificationContainer>
      <NotificationLeft isUnread={isUnread}>
        <NotificationAvatar
          href={buyerHref}
          userId={buyerId as Address}
          username={buyerName}
          avatarUri={buyerAvatarURI}
        />
        <NotificationText>
          <NotificationUser href={buyerHref} name={buyerName} />
          <NotificationDetails
            text="Purchased"
            linkText={title}
            linkHref={recordPath}
            timestamp={purchaseDate}
          />
        </NotificationText>
      </NotificationLeft>
      <NotificationArtwork
        href={recordPath}
        title={title}
        creatorName={buyerName}
        artworkUri={artworkSrc}
      />
    </NotificationContainer>
  );
};
