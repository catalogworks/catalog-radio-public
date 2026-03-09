import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/utils/tailwind";

type ListeningRecordSkeletonProps = {
  className?: string;
};

export const ListeningRecordSkeleton = ({
  className,
}: ListeningRecordSkeletonProps) => (
  <div
    className={cn(
      "flex w-2/5 flex-shrink-0 flex-col gap-2 sm:w-auto",
      className,
    )}
  >
    <Skeleton className="aspect-square w-full shrink-0" />
    <Skeleton className="h-4 w-32" />
    <Skeleton className="h-4 w-20" />
  </div>
);

ListeningRecordSkeleton.displayName = "ListeningRecordSkeleton";
