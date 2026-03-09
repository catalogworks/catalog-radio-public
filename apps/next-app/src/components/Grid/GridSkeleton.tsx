import { forwardRef } from "react";
import { Skeleton } from "@/components/ui/Skeleton";

export const GridSkeleton = forwardRef<HTMLDivElement>((_, ref) => {
  return (
    <>
      {/* Mobile view */}
      <div ref={ref} className="flex flex-col gap-1">
        <Skeleton className="aspect-square w-full shrink-0" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-20" />
      </div>
      {/* Desktop view */}
      {Array.from({ length: 4 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
        <div key={i} className="hidden gap-1 sm:flex sm:flex-col">
          <Skeleton className="aspect-square w-full shrink-0" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </>
  );
});

GridSkeleton.displayName = "GridSkeleton";
