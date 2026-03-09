// Components
import { Skeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Typography";

type InfoItemSkeletonProps = { label: string };
const InfoItemSkeleton = ({ label }: InfoItemSkeletonProps) => {
  return (
    <div className="flex flex-col">
      <Text variant="caption">{label}</Text>
      <Skeleton className="mt-1 h-5 w-16" />
    </div>
  );
};

const ArtworkSkeleton = () => (
  <div className="relative aspect-square w-full shrink-0 2xs:h-[250px] 2xs:w-[250px] 2xl:h-75 2xl:w-75">
    <Skeleton className="h-full w-full rounded-xl" />
  </div>
);

export const HeroSkeleton = ({ isTrackPage }: { isTrackPage: boolean }) => {
  return (
    <div className="relative min-h-[300px] px-6 2xs:min-h-[350px] 2xl:min-h-[400px]">
      <div className="absolute right-4 top-4 hidden sm:block">
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <div className="absolute inset-0 z-[-1] hidden bg-gradient-to-b from-secondary/30 to-background 2xs:block" />
      <div className="mx-auto flex w-full flex-col gap-5 py-5 2xs:flex-row 2xs:gap-12 2xs:py-12 md:max-w-[1250px] 2xl:max-w-[1350px] 2xl:py-16">
        <ArtworkSkeleton />
        {/* MOBILE */}
        <div className="flex flex-col 2xs:hidden">
          <Skeleton className="h-7 w-48" />
          <div className="text-md mt-2 flex items-center text-muted-foreground">
            <Skeleton className="h-5 w-24" />
            &nbsp;•&nbsp;
            <Skeleton className="h-5 w-12" />
            &nbsp;•&nbsp;
            <Skeleton className="h-5 w-20" />
          </div>
        </div>
        <div className="hidden flex-col gap-5 2xs:flex">
          <div className="flex flex-col justify-center gap-2">
            <Skeleton className="h-7 w-48 pt-2" />
            <Skeleton className="h-5 w-32" />
          </div>
          <div className="grid w-[520px] grid-cols-3 gap-x-4 gap-y-8">
            <InfoItemSkeleton label="Release date" />
            <InfoItemSkeleton label="Genre" />
            <InfoItemSkeleton label="Label" />
            <InfoItemSkeleton label={isTrackPage ? "From" : "Type"} />
            <InfoItemSkeleton label={isTrackPage ? "BPM" : "Total length"} />
            <InfoItemSkeleton label="Format" />
          </div>
        </div>
      </div>
    </div>
  );
};
