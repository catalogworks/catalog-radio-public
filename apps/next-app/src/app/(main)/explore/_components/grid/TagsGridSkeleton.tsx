// Components
import { TagsGridContainer } from "./TagsGridContainer";
import { Skeleton } from "@/components/ui/Skeleton";

export const TagsGridSkeleton = () => (
  <section className="mx-auto w-full md:max-w-[1250px]">
    {/* Header Skeleton */}
    <Skeleton className="mb-2 mt-5 h-5 w-32" />

    {/* Grid Skeleton */}
    <TagsGridContainer>
      {[...Array(15)].map((_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
        <div key={index} className="flex flex-col gap-2">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </TagsGridContainer>
  </section>
);
