// Components
import { Separator } from "@/components/ui/Separator";
import { Skeleton } from "@/components/ui/Skeleton";
import { GridSkeleton } from "@/components/Grid/GridSkeleton";

const BackgroundSkeleton = () => (
  <div className="relative -ml-[calc((100vw-100%)/2)] -mr-[calc((100vw-100%)/2)] -mt-8 h-[90px] w-screen overflow-hidden md:h-[180px]">
    <Skeleton className="h-full w-full rounded-none" />
  </div>
);

const HeaderSkeleton = () => (
  <section className="relative -mt-12">
    <div className="w-fit">
      <Skeleton className="h-28 w-28 rounded-full" />
    </div>
    <div className="absolute right-0 -mt-12">
      <div className="flex items-center gap-3">
        <Skeleton className="h-9 w-[85px] rounded-xl" />
      </div>
    </div>
    <div className="mt-4">
      <Skeleton className="mb-1 h-7 w-32" />
      <Skeleton className="h-5 w-24" />
    </div>
  </section>
);

const NavigationSkeleton = () => (
  <div className="mt-9 flex gap-4 font-sans text-base font-medium text-muted-foreground">
    <div className="">Releases</div>
    <div className="">Collection</div>
  </div>
);

export const GridContentSkeleton = () => (
  <div className="grid grid-cols-1 gap-x-4 gap-y-8 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
    <GridSkeleton />
  </div>
);

export const ProfileSkeleton = () => (
  <div className="mx-auto my-15 w-full px-4 py-8 sm:px-8 md:max-w-[1250px] lg:px-0 2xl:max-w-[1350px]">
    <BackgroundSkeleton />
    <HeaderSkeleton />
    <NavigationSkeleton />
    <Separator className="mb-4 mt-3 w-full" />
    <GridContentSkeleton />
  </div>
);
