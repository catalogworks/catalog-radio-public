import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { Skeleton } from "@/components/ui/Skeleton";
import { PlaybackButton } from "@/components/PlaybackButton";

const TrackItemSkeleton = ({ order }: { order: number }) => (
  <div className="flex h-12 items-center gap-x-3 2xs:min-w-150 2xs:gap-x-5 2xs:p-3 2xs:pr-5 xs:h-[73.59px]">
    <PlaybackButton
      playing={false}
      loading={false}
      disabled
      variant="trackItemPaused"
      size="xs"
    />
    <Text className="w-4 shrink-0 text-center font-medium" variant="caption">
      {order}
    </Text>
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-5">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="hidden h-4 w-8 xs:block" />
      </div>
      <Skeleton className="mb-1 h-3 w-16" />
    </div>
    <Button
      variant="text"
      disabled
      className="ml-auto mr-3 inline self-center 2xs:mr-0 xs:hidden"
    >
      buy
    </Button>
  </div>
);

export const TracklistSkeleton = () => (
  <div className="flex w-full shrink flex-col gap-5 2xs:inline 2xs:max-w-[646px]">
    {Array(6)
      .fill("")
      .map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: index doesn't change here
        <TrackItemSkeleton order={i + 1} key={i} />
      ))}
  </div>
);
