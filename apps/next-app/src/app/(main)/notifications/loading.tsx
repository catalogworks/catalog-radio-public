// Components
import { Skeleton } from "@/components/ui/Skeleton";
import {
  NotificationContainer,
  NotificationLeft,
  NotificationText,
} from "./_components/Notification";
import { Headers } from "./_components/Headers";

const NotificationSkeleton = () => {
  return (
    <NotificationContainer>
      <NotificationLeft isUnread={false}>
        <Skeleton className="h-11 w-11 rounded-full" />
        <NotificationText>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-44" />
        </NotificationText>
      </NotificationLeft>
    </NotificationContainer>
  );
};

const NotificationsSkeleton = () => (
  <div className="flex flex-col gap-4">
    <Headers />
    <div className="flex flex-col">
      <NotificationSkeleton />
      <NotificationSkeleton />
      <NotificationSkeleton />
      <NotificationSkeleton />
    </div>
  </div>
);

export default NotificationsSkeleton;
