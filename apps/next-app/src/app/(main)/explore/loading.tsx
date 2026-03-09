// Components
import { TagsSidebarSkeleton } from "./_components/sidebar/TagsSidebarSkeleton";
import { FilterTagsButtonSkeleton } from "./_components/sidebar/FilterTagsButton";
import { TagsGridSkeleton } from "./_components/grid/TagsGridSkeleton";

const TagsSkeleton = () => (
  <div className="mx-auto flex w-full max-w-[1620px] justify-between px-4 md:px-6 md:pb-4 md:pt-6 lg:px-4">
    <TagsSidebarSkeleton />
    <main className="flex-1 md:pl-6 lg:pl-8">
      <FilterTagsButtonSkeleton />
      <TagsGridSkeleton />
    </main>
  </div>
);

export default TagsSkeleton;
