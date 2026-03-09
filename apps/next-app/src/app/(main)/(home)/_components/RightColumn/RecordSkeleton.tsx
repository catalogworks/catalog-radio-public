import { Skeleton } from "@/components/ui/Skeleton";

export const RecordSkeleton = () => (
  <div className="flex items-center gap-4 rounded-lg p-2">
    <Skeleton className="h-[50px] w-[50px] rounded" />
    <div className="my-auto flex flex-col gap-2">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-20" />
    </div>
  </div>
);
