// Components
import { Text } from "@/components/ui/Typography";
import { PaginatedNotificationsScroller } from "./_components/PaginatedNotificationsScroller";
import { TextContainer } from "./_components/TextContainer";

// Utils
import { getNotifications } from "@/utils/notifications";
import { getServerSession } from "@/utils/api/session";
import { notFound } from "next/navigation";

// Types
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notifications - Catalog",
};

const NotificationsPage = async () => {
  const session = await getServerSession();
  if (!session?.address || !session.jwt) notFound();
  const { address: userId, jwt } = session;

  const { notifications } = await getNotifications({ userId, jwt });

  if (!notifications.length) {
    return (
      <TextContainer>
        <Text>You don&apos;t have any notifications yet</Text>
      </TextContainer>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <PaginatedNotificationsScroller
        initialNotifications={notifications}
        userId={userId}
        jwt={jwt}
      />
    </div>
  );
};

export default NotificationsPage;
