import { Skeleton } from "@/components/ui/Skeleton";

export const FeedItemSkeleton = ({
  skeletonRef,
}: { skeletonRef: (node?: Element | null) => void }) => (
  <div
    ref={skeletonRef}
    className="flex flex-col gap-5 rounded-3xl bg-card p-5"
  >
    <div className="flex gap-4">
      <div className="my-auto flex items-center gap-2">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-5 w-32 rounded-full md:w-64" />
      </div>
      <Skeleton className="ml-auto h-9 w-15 rounded-xl max-sm:hidden" />
    </div>
    <div className="flex items-start gap-4 max-sm:flex-col sm:items-center">
      <Skeleton className="h-40 w-40 shrink-0 rounded-lg" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-48 rounded-full" />
        <Skeleton className="h-5 w-32 rounded-full" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-8 rounded-full" />
          <Skeleton className="h-5 w-8 rounded-full" />
          <Skeleton className="h-5 w-8 rounded-full" />
        </div>
      </div>
    </div>
  </div>
);
