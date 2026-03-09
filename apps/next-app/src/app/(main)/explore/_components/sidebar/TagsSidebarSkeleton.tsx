import { Skeleton } from "@/components/ui/Skeleton";

export const TagsSidebarSkeleton = () => (
  <aside className="sticky top-18 hidden w-75 flex-none self-start rounded-lg border border-sidebar-border bg-background p-2 shadow md:block">
    <Skeleton className="h-[calc(100vh-216px)] w-full" />
  </aside>
);
