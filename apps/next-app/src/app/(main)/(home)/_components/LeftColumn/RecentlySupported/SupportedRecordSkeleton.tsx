import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/utils/tailwind";

type SupportedRecordSkeletonProps = {
  className?: string;
};

export const SupportedRecordSkeleton = ({
  className,
}: SupportedRecordSkeletonProps) => (
  <div
    className={cn(
      "flex w-2/5 flex-shrink-0 flex-col gap-2 sm:w-auto",
      className,
    )}
  >
    <Skeleton className="aspect-square w-full shrink-0" />
    <Skeleton className="h-4 w-32" />
    <Skeleton className="h-4 w-20" />
    <div className="flex items-center gap-2">
      <Skeleton className="size-6 rounded-full" />
      <Skeleton className="h-3 w-16" />
    </div>
  </div>
);

SupportedRecordSkeleton.displayName = "SupportedRecordSkeleton";
