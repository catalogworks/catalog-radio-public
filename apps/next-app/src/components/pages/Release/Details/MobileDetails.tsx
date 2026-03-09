// Components
import { Separator } from "@/components/ui/Separator";
import { Heading } from "@/components/ui/Typography";
import { OneOfOneHolder } from "../Hero/OneOfOneHolder";
import { InfoItem } from "../Hero/InfoItem";

// Utils
import {
  flattenPlayableRecord,
  getRecordFormat,
  getRecordReleaseDate,
} from "@/utils/selectors/record";
import { getLegacyTrackOwner } from "@/utils/selectors/track";
import { getReleasePath } from "@/utils/selectors/release";
import { getIsPreviewRoute } from "@/utils/path";
import { headers } from "next/headers";

// Types
import type {
  RecordPageLegacyTrack,
  RecordPageRecord,
} from "@/types/selectors";
import type { Address } from "viem";

export const MobileDetails = async (
  props: RecordPageRecord & { recentSupporter?: Address },
) => {
  const isPreviewRoute = getIsPreviewRoute(await headers());

  const { track, release } = props;
  const { releasedAtTimestamp } = getRecordReleaseDate(props);
  const { creator, isCrTrack, formattedDuration } =
    flattenPlayableRecord(props);
  const genre = release?.release_genre;
  const format = getRecordFormat(props);

  const showExtendedInfo = (isCrTrack || !track) && release;

  return (
    <div className="flex flex-col 2xs:hidden">
      <Heading variant="textEmphasis" className="mb-2">
        Details
      </Heading>
      <Separator />
      <div className="mt-4 flex justify-between">
        <div className="flex flex-col gap-5">
          <InfoItem label="Release date" value={releasedAtTimestamp} isMobile />
          {showExtendedInfo ? (
            <>
              <InfoItem
                label="Genre"
                value={genre?.name || "None"}
                href={genre?.id ? `/explore?tagId=${genre?.id}` : undefined}
                isMobile
              />
              <InfoItem
                label="Label"
                value={creator.isLabel ? creator.name : release.label || "None"}
                href={creator.isLabel ? `/${creator.handle}` : undefined}
                isMobile
              />
            </>
          ) : (
            !isPreviewRoute && (
              <OneOfOneHolder
                id={getLegacyTrackOwner(track as RecordPageLegacyTrack)} // if we get here, then this is a legacy track
                isMobile
              />
            )
          )}
        </div>
        <div className="flex flex-col gap-5 text-right">
          {showExtendedInfo &&
            (track ? (
              <>
                <InfoItem
                  label="From"
                  value={release.title}
                  href={`/${getReleasePath(release)}`}
                  isMobile
                />
                <InfoItem
                  label="BPM"
                  value={"bpm" in track && track.bpm ? track.bpm : "—"}
                  isMobile
                />
              </>
            ) : (
              <>
                <InfoItem label="Type" value={release.type} isMobile />
                <InfoItem
                  label="Total length"
                  value={formattedDuration}
                  isMobile
                />
              </>
            ))}
          <InfoItem label="Format" value={format} isMobile />
        </div>
      </div>
    </div>
  );
};
