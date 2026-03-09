// Components
import { TrackItem } from "./TrackItem";

// Types
import type { RecordPageRecord } from "@/types/selectors";

export const TrackList = ({
  releaseShortUrl,
  release,
  track,
}: RecordPageRecord & { releaseShortUrl?: string }) => {
  const tracks = track ? [{ track, order: 1 }] : release.tracks;
  return (
    <div className="flex w-full shrink flex-col gap-5 2xs:inline 2xs:max-w-[600px]">
      {/* @ts-expect-error - we're ensuring order is always provided above */}
      {tracks.map(({ track, order }) => {
        return (
          <TrackItem
            key={track.id}
            order={order}
            // @ts-ignore — not sure how to fix this atm
            track={track}
            release={release}
            releaseShortUrl={releaseShortUrl}
          />
        );
      })}
    </div>
  );
};
