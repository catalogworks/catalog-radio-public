// Components
import { textVariants } from "@/components/ui/Typography";
import Image from "next/image";
import Link from "next/link";
import { RecordArtists } from "@/components/Grid/RecordArtists";
import { PlaybackButton } from "@/components/PlaybackButton";
import { FeedItemTags } from "./FeedItemTags";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { getOptimizedImageUrl } from "@/utils/images";
import { cn } from "@/utils/tailwind";

// Hooks
import { useUserIsSupporter } from "@/hooks/useUserIsSupporter";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { useState } from "react";

// Types
import type { PlayableRecord, PlayableTrack } from "@/types/selectors";
import { type FeedItem as FeedEvent } from "@/types/feed";
import { constructFeedReferralLink } from "@/utils/referralRewards";

// Constants
import { FeedItemType } from "@/types/feed";

type FeedItemRecordProps = {
  item: FeedEvent;
  referralCode?: string;
  queue: PlayableTrack[];
};

export const FeedItemRecord = ({ item, queue }: FeedItemRecordProps) => {
  const [isHovering, setIsHovering] = useState(false);
  const record = item as PlayableRecord;

  const {
    title,
    artworkSrc,
    artworkAlt,
    path,
    queue: releaseTracks,
    isPlayable,
  } = flattenPlayableRecord(record);

  const userIsSupporter = useUserIsSupporter({ record });

  const optimizedArtworkURL = getOptimizedImageUrl({
    imageUri: artworkSrc,
    options: { width: 300, height: 300 },
  });

  const {
    playerIsPlaying,
    itemIsLoading,
    isThisTrack,
    thisReleaseIsPlaying,
    handlePlayPauseToggle,
  } = useMusicPlayer({
    track: releaseTracks[0],
    queue,
    lazilyFetchReleaseTracks: !record.track, // don't fetch more tracks for single tracks w/in a release
  });

  const isPlaying = (thisReleaseIsPlaying || isThisTrack) && playerIsPlaying;
  const showPlaybackButton =
    (isHovering || thisReleaseIsPlaying || isThisTrack) &&
    (isPlayable || userIsSupporter);

  return (
    <div className="flex w-full items-start gap-4 max-sm:flex-col sm:items-center">
      <div
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        className="relative shrink-0"
      >
        <Link href={constructFeedReferralLink(`/${path}`, item)} passHref>
          <Image
            src={optimizedArtworkURL}
            alt={artworkAlt}
            width={160}
            height={160}
            draggable={false}
            className="aspect-square shrink-0 cursor-pointer select-none rounded-lg object-cover active:opacity-80"
          />
        </Link>
        <PlaybackButton
          variant="artwork"
          size="gridItem"
          loading={itemIsLoading}
          playing={isPlaying}
          onClick={handlePlayPauseToggle}
          className={cn(
            "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
            showPlaybackButton
              ? "opacity-100"
              : "opacity-0 pointer-events-none",
          )}
        />
      </div>
      <div className="flex min-w-0 max-w-full flex-1 flex-col overflow-hidden">
        <Link
          href={constructFeedReferralLink(`/${path}`, item)}
          className={cn(
            textVariants({ variant: "text" }),
            "block w-full hover:underline truncate",
          )}
        >
          {title}
        </Link>
        <RecordArtists
          referrer={item.type === FeedItemType.Purchase ? item.user : undefined}
          record={record}
          className="mt-0 block truncate"
          textSize="text-base"
        />
        <FeedItemTags record={record} />
      </div>
    </div>
  );
};
