// Components
import { HeroSkeleton } from "./Hero/HeroSkeleton";
import { TracklistSkeleton } from "./Tracks/TracklistSkeleton";
import { DetailsSkeleton } from "./Details/DetailsSkeleton";
import { BuyShareButtonsSkeleton } from "./Details/BuyShareButtons/BuyShareButtonsSkeleton";

// Utils
import { headers } from "next/headers";

const ReleasePageSkeleton = async () => {
  const reqHeaders = await headers();
  const pathname = reqHeaders?.get("x-pathname");
  const isTrackPage = !!pathname?.includes("/track/");

  return (
    <div className="mt-15 flex flex-grow flex-col duration-500 animate-in fade-in-0">
      <HeroSkeleton isTrackPage={isTrackPage} />
      <div className="inline px-4 2xs:hidden">
        <BuyShareButtonsSkeleton />
      </div>
      <div className="flex flex-grow bg-[var(--palette-background)] px-4 pb-25 pt-8">
        <div className="mx-auto flex w-full flex-grow flex-col justify-between gap-8 2xs:flex-row md:max-w-[1250px] 2xl:max-w-[1350px]">
          <TracklistSkeleton />
          <DetailsSkeleton isTrackPage={isTrackPage} />
        </div>
      </div>
    </div>
  );
};

export default ReleasePageSkeleton;
