"use client";

// Components
import { Heading, Text, textVariants } from "@/components/ui/Typography";
import { Record } from "./Record";
import { RecordSkeleton } from "./RecordSkeleton";
import { Button } from "@/components/ui/Button";

// Hooks
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { usePlayer } from "@/store/MusicPlayerContext";
import { useQuery } from "@tanstack/react-query";

// Utils
import { getCatalogSelectsQueryOptions } from "@/utils/queries/catalogselects";
import { createQueue } from "@/utils/musicPlayer";

// Types
import type { QueueableItem } from "@/types/selectors";

export const RecentlyPlayed = () => {
  const { loadingRecentlyPlayed, recentlyPlayedTracks: recentlyPlayed } =
    usePlayer();

  // handle playing a catalog selects record, when nothing
  const {
    data: selectedRecords,
    isLoading,
    isError,
  } = useQuery(getCatalogSelectsQueryOptions);

  const selectsQueue = createQueue(
    selectedRecords?.map(
      ({ track, release }) => track || release,
    ) as QueueableItem[],
  );

  const recentlyPlayedQueue = createQueue(recentlyPlayed);
  const catalogSelectsRecordToPlay = selectedRecords?.[0];

  const { handlePlayPauseToggle: loadCatalogSelects } = useMusicPlayer({
    track:
      catalogSelectsRecordToPlay?.track ??
      catalogSelectsRecordToPlay?.release?.tracks[0].track,
    queue: selectsQueue,
    lazilyFetchReleaseTracks: Boolean(!catalogSelectsRecordToPlay?.track),
  });

  if (!loadingRecentlyPlayed && !recentlyPlayed.length) {
    return (
      <section className="flex flex-col gap-4">
        <Heading
          variant="h5"
          as="h3"
          className={textVariants({ variant: "smallHeading" })}
        >
          Recently played
        </Heading>

        <div className="flex h-[150px] min-w-80 max-w-100 flex-col items-center justify-center gap-1 rounded-2xl border border-border">
          <Text variant="caption" className="text-center">
            No play history yet!
          </Text>
          {isLoading || isError ? (
            <Text variant="caption" className="text-center underline">
              Listen to something
            </Text>
          ) : (
            <Button
              onClick={loadCatalogSelects}
              variant="textUnderlineSecondary"
              className="text-center"
            >
              Listen to something
            </Button>
          )}
        </div>
      </section>
    );
  }

  // TODO - handle error loading recently played

  return (
    <section className="flex flex-col gap-4">
      <Heading
        variant="h5"
        as="h3"
        className={textVariants({ variant: "smallHeading" })}
      >
        Recently played
      </Heading>
      {loadingRecentlyPlayed ? (
        <div className="flex w-full flex-col">
          {new Array(5).fill(0).map(() => (
            <RecordSkeleton key={Math.random()} />
          ))}
        </div>
      ) : (
        <div className="flex w-full">
          <div className="flex w-full flex-col">
            {recentlyPlayed.map((track) => (
              <Record
                key={track.id}
                record={{ track }}
                queue={recentlyPlayedQueue}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
