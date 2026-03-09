import { Separator } from "@/components/ui/Separator";
import { Skeleton } from "@/components/ui/Skeleton";
import { Heading, Text } from "@/components/ui/Typography";
import { BuyShareButtonsSkeleton } from "./BuyShareButtons/BuyShareButtonsSkeleton";
import { SupporterAvatarSkeleton } from "./Supporters/SupporterAvatarSkeleton";

const DescriptionSkeleton = () => (
  <div className="flex flex-col gap-2">
    <Heading variant="textEmphasis">Description</Heading>
    <Separator />
    <Skeleton className="mt-1 h-32" />
  </div>
);

const SupportersSkeleton = () => (
  <div className="flex flex-col gap-2">
    <Heading variant="textEmphasis">Supporters</Heading>
    <Separator />
    <div className="mt-2 flex w-full flex-row flex-wrap gap-2 md:grid md:grid-cols-[repeat(auto-fill,min(36px))]">
      <SupporterAvatarSkeleton />
    </div>
  </div>
);

const TagsSkeleton = () => (
  <div className="flex flex-col gap-2">
    <Heading variant="textEmphasis">Tags</Heading>
    <div className="mt-1 flex gap-3">
      {Array(4)
        .fill("")
        .map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fine here
          <Skeleton key={`tags-skeleton-${i}`} className="h-4 w-12" />
        ))}
    </div>
  </div>
);

type MobileInfoItemSkeletonProps = { label: string };

const MobileInfoItemSkeleton = ({ label }: MobileInfoItemSkeletonProps) => (
  <div className="flex flex-col">
    <Text variant="caption" className="text-muted-foreground">
      {label}
    </Text>
    <Skeleton className="mt-1 h-4 w-16" />
  </div>
);

const MobileDetailsSkeleton = ({ isTrackPage }: { isTrackPage: boolean }) => (
  <div className="flex flex-col 2xs:hidden">
    <Heading variant="textEmphasis" className="mb-2">
      Details
    </Heading>
    <Separator />
    <div className="mt-4 flex justify-between">
      <div className="flex flex-col gap-5">
        <MobileInfoItemSkeleton label="Release date" />
        <MobileInfoItemSkeleton label="Genre" />
        <MobileInfoItemSkeleton label="Label" />
      </div>
      <div className="flex flex-col items-end gap-5 text-right">
        <MobileInfoItemSkeleton label={isTrackPage ? "From" : "Type"} />
        <MobileInfoItemSkeleton label={isTrackPage ? "BPM" : "Total length"} />
        <MobileInfoItemSkeleton label="Format" />
      </div>
    </div>
  </div>
);

export const DetailsSkeleton = ({ isTrackPage }: { isTrackPage: boolean }) => {
  return (
    <div className="flex max-w-[446px] flex-grow flex-col gap-9 2xs:min-w-[446px]">
      <div className="hidden 2xs:inline">
        <BuyShareButtonsSkeleton />
      </div>
      <div className="order-first flex 2xs:order-last">
        <TagsSkeleton />
      </div>
      <div className="flex flex-col gap-9">
        <DescriptionSkeleton />
        <SupportersSkeleton />
      </div>
      <MobileDetailsSkeleton isTrackPage={isTrackPage} />
    </div>
  );
};
