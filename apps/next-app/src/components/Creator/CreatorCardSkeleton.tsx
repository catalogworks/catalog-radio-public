import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/utils/tailwind";

interface CreatorCardSkeletonProps {
  className?: string;
}

export const CreatorCardSkeleton = ({
  className,
}: CreatorCardSkeletonProps) => (
  <Card
    className={cn(
      "w-2/5 flex-shrink-0 border-none sm:w-auto rounded-3xl",
      className,
    )}
  >
    <CardContent className="flex flex-col gap-3 p-4">
      <Skeleton className="aspect-square w-full rounded-full" />
      <div className="flex flex-col gap-1">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <Skeleton className="h-9 w-full rounded-lg" />
    </CardContent>
  </Card>
);

CreatorCardSkeleton.displayName = "SupportedRecordSkeleton";
