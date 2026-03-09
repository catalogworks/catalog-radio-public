import { Skeleton } from "@/components/ui/Skeleton";

export const SelectedRecordSkeleton = () => (
  <div className="flex flex-col gap-2">
    <Skeleton className="aspect-square w-full shrink-0" />
    <Skeleton className="h-4 w-32" />
    <Skeleton className="h-4 w-20" />
    <Skeleton className="h-4 w-20" />
    {/* <div className="flex items-center gap-2"> */}
    {/* <Skeleton className="h-6 w-6 rounded-full" /> */}
    <Skeleton className="h-3 w-16" />
    {/* </div> */}
  </div>
);

SelectedRecordSkeleton.displayName = "SelectedRecordSkeleton";
