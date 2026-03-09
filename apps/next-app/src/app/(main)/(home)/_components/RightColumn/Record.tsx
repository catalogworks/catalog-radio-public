"use client";

// Components
import { Text, textVariants } from "@/components/ui/Typography";
import Image from "next/image";
import Link from "next/link";
import { PlaybackButton } from "@/components/PlaybackButton";

// Hooks
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { useState } from "react";

// Types
import type { PlayableRecord, PlayableTrack } from "@/types/selectors";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { cn } from "@/utils/tailwind";

type RecordProps = {
  record: PlayableRecord;
  queue: PlayableTrack[];
  showVinylEffect?: boolean;
};

export const Record = ({
  record,
  queue,
  showVinylEffect = false,
}: RecordProps) => {
  const {
    title,
    artworkSrc,
    artworkAlt,
    creator,
    displayedCollaborators,
    showCreator,
    path,
  } = flattenPlayableRecord(record);

  const [isHovering, setIsHovering] = useState(false);

  const track = record.track ?? record.release?.tracks[0].track;
  const isSingleTrack = !!record.track;

  const {
    itemIsLoading,
    playing: isPlaying,
    isThisTrack,
    thisReleaseIsPlaying,
    handlePlayPauseToggle,
  } = useMusicPlayer({
    track,
    queue,
    lazilyFetchReleaseTracks: !isSingleTrack,
    isSingleTrack,
  });

  const showPlaybackButton =
    isHovering || (isSingleTrack ? isThisTrack : thisReleaseIsPlaying);

  return (
    <div
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className="duration-250 flex w-full items-center gap-4 rounded-lg p-2 transition-all hover:bg-card"
    >
      <div className="relative shrink-0">
        {/* Vinyl record that slides out on hover - only for collection variant */}
        {showVinylEffect && (
          <Image
            src="/assets/icons/music/vinyl-collection-4.png"
            alt="Vinyl record"
            width={50}
            height={50}
            className={cn(
              "absolute -left-2 top-0 opacity-0 transition-all duration-250 ease-out z-0 aspect-square select-none",
              isHovering
                ? "translate-x-[29px] opacity-100"
                : "translate-x-[8px]",
            )}
          />
        )}

        {/* Album artwork */}
        <Image
          src={artworkSrc}
          alt={artworkAlt}
          width={50}
          height={50}
          className="relative z-10 aspect-square select-none rounded-sm object-cover"
        />

        {/* Playback button overlay */}
        <PlaybackButton
          variant="artwork"
          size="sm"
          loading={itemIsLoading}
          playing={isPlaying}
          onClick={handlePlayPauseToggle}
          className={cn(
            !showPlaybackButton && "hidden",
            "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20",
          )}
        />
      </div>
      <div
        className={cn(
          "flex min-w-0 flex-col transition-all duration-250",
          showVinylEffect && isHovering && "ml-3",
        )}
      >
        <Link
          href={`/${path}`}
          className={cn(
            textVariants({ variant: "text" }),
            "hover:underline truncate",
          )}
        >
          {title}
        </Link>
        <Text variant="textSmall" className="text-muted-foreground">
          {showCreator && (
            <Link href={`/${creator.handle}`} className="hover:underline">
              {creator.name}
            </Link>
          )}
          {displayedCollaborators?.map(({ user }, i) => (
            <span key={user.id}>
              {(!creator.isLabel || i !== 0) && ", "}
              <Link
                key={user.id}
                href={`/${user.handle}`}
                className="hover:underline"
              >
                {user.name}
              </Link>
            </span>
          ))}
        </Text>
      </div>
    </div>
  );
};
