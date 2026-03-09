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
  CollaboratorNotificationData,
} from "@catalogworks/notification-api-types/api";
import type { Address } from "viem";

type AddedToRecordProps = {
  notification: NotificationPayload<CollaboratorNotificationData>;
  isUnread?: boolean;
};

export const AddedToRecord = ({
  notification,
  isUnread = false,
}: AddedToRecordProps) => {
  const {
    createdAt,
    data: { releaseCreator },
  } = notification;
  const {
    data: { title, artworkUri },
  } = reduceNotificationPayloadData(notification);

  const creatorHref = `/${releaseCreator.handle}`;
  const recordPath = getRecordPath(notification);
  const artworkSrc = getOptimizedImageUrl({
    imageUri: getArweaveUri(artworkUri),
    options: { width: 100, height: 100 },
  });

  return (
    <NotificationContainer>
      <NotificationLeft isUnread={isUnread}>
        <NotificationAvatar
          href={creatorHref}
          userId={releaseCreator.id as Address}
          username={releaseCreator.name}
          avatarUri={releaseCreator.picture_uri}
        />
        <NotificationText>
          <NotificationUser href={creatorHref} name={releaseCreator.name} />
          <NotificationDetails
            text="Added you to"
            linkText={title}
            linkHref={recordPath}
            timestamp={createdAt as Date}
          />
        </NotificationText>
      </NotificationLeft>
      <NotificationArtwork
        href={recordPath}
        title={title}
        creatorName={releaseCreator.name}
        artworkUri={artworkSrc}
      />
    </NotificationContainer>
  );
};
