"use client";

// Components
import { Text } from "@/components/ui/Typography";

const NotificationsError = () => {
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-card px-8 py-6 text-muted-foreground shadow-md">
      <Text>
        We&apos;re having trouble fetching your notifications
        <br />
        Please refresh and try again
      </Text>
    </div>
  );
};

export default NotificationsError;
