"use client";

// Components
import { Separator } from "@/components/ui/Separator";
import { Heading } from "@/components/ui/Typography";
import { ReleaseBackground } from "./ReleaseBackground";
import { OneOfOneHolder } from "./OneOfOneHolder";
import { ArtworkCover } from "./ArtworkCover";
import { CreatorLink } from "./CreatorLink";
import { MobileHero } from "./MobileHero";
import { InfoItem } from "./InfoItem";

// Hooks
import { usePageName } from "@/hooks/usePageName";
import { useUser } from "@/store/UserContext";
import { useState } from "react";

// Utils
import {
  flattenPlayableRecord,
  getRecordFormat,
  getRecordReleaseDate,
} from "@/utils/selectors/record";
import {
  getDynamicReleasePath,
  getReleasePath,
} from "@/utils/selectors/release";
import { getLegacyTrackOwner, getShowCreator } from "@/utils/selectors/track";
import { getOptimizedImageUrl } from "@/utils/images";

// Constants
import { RELEASE_PREVIEW_PAGE, TRACK_PREVIEW_PAGE } from "@/constants/mixpanel";

// Types
import type {
  RecordPageLegacyTrack,
  RecordPageRecord,
} from "@/types/selectors";
import type { RELEASE_TYPE } from "@/constants/release";

export const Hero = (
  props: RecordPageRecord & { releaseShortUrl?: string },
) => {
  const pageName = usePageName();
  const isPreviewRoute = [RELEASE_PREVIEW_PAGE, TRACK_PREVIEW_PAGE].includes(
    pageName ?? "",
  );

  const { userId: loggedInUserId } = useUser();

  const [isColorPickerActive, setIsColorPickerActive] = useState(false);

  const {
    title,
    artworkSrc,
    artworkAlt,
    formattedDuration,
    isCrTrack,
    showCreator: _showCreator,
    isLegacyTrack,
    creator,
    displayedCollaborators,
    collaborators,
    queue,
    isPlayable,
    backgroundSrc,
  } = flattenPlayableRecord(props);

  const { track, release, releaseShortUrl } = props;
  // @ts-ignore - theme property exists at runtime but not in types
  const theme = release?.theme ?? track?.release?.[0]?.theme;

  const showCreator = isPreviewRoute
    ? getShowCreator(
        release?.creator.is_label ?? false,
        displayedCollaborators?.length,
        release?.type as RELEASE_TYPE,
      )
    : _showCreator;

  const collaboratorsToDisplay = isPreviewRoute
    ? collaborators
    : displayedCollaborators;

  const { releasedAtTimestamp } = getRecordReleaseDate(props);
  const format = getRecordFormat(props);
  const genre = release?.release_genre;

  const optimizedArtworkSrc = getOptimizedImageUrl({
    imageUri: artworkSrc,
    options: { width: 500, height: 500 },
  });

  const showEditButton =
    creator?.id === loggedInUserId &&
    !isLegacyTrack &&
    !isPreviewRoute &&
    !track;

  return (
    <div className="duration-350 relative px-6 animate-in fade-in-50 max-xs:bg-[var(--palette-background)]">
      <ReleaseBackground
        releaseId={release?.id || track?.release?.[0].id}
        artworkSrc={backgroundSrc}
        theme={theme}
        showEditButton={showEditButton}
        onColorPickerActiveChange={setIsColorPickerActive}
      />
      <div
        className="mx-auto flex w-full flex-col gap-5 py-5 2xs:flex-row 2xs:gap-12 2xs:py-12 md:max-w-[1250px] 2xl:max-w-[1350px] 2xl:py-16"
        style={{
          pointerEvents: isColorPickerActive ? "none" : "auto",
          opacity: isColorPickerActive ? 0 : 1,
          transition: "opacity 0.2s ease-in-out",
        }}
      >
        <ArtworkCover
          optimizedArtworkSrc={optimizedArtworkSrc}
          artworkSrc={artworkSrc}
          artworkAlt={artworkAlt}
          queue={queue}
          release={release}
          isPlayable={isPlayable}
        />
        <Separator className="relative left-1/2 right-1/2 -mx-[50vw] -mb-2 w-screen text-[var(--palette-border)] xs:hidden" />
        {/* hidden on desktop */}
        <MobileHero {...props} />
        {/* hidden on mobile */}
        <div className="hidden flex-col gap-5 2xs:flex">
          <div>
            {/* intentional override of the <Typography> palette colors */}
            <Heading
              className="max-w-[70%] text-pretty pt-2 text-2xl text-primary"
              as="h1"
            >
              {title}
            </Heading>
            <div className="flex">
              {showCreator && (
                <CreatorLink
                  creator={creator}
                  showComma={!!collaboratorsToDisplay?.length}
                />
              )}
              {collaboratorsToDisplay?.map(({ user }, i) => (
                <CreatorLink
                  key={user.id}
                  creator={user}
                  showComma={i !== collaboratorsToDisplay.length - 1}
                />
              ))}
            </div>
          </div>
          <div className="grid w-[520px] grid-cols-3 gap-x-4 gap-y-8">
            <InfoItem label="Release date" value={releasedAtTimestamp} />
            {((isCrTrack && release) || release) && (
              <>
                <InfoItem
                  label="Genre"
                  value={genre?.name || "None"}
                  href={genre?.id ? `/explore?tagId=${genre?.id}` : undefined}
                />
                <InfoItem
                  label="Label"
                  value={
                    creator.isLabel ? creator.name : release.label || "None"
                  }
                  href={creator.isLabel ? `/${creator.handle}` : undefined}
                  valueClassName="whitespace-nowrap"
                />
                {track ? (
                  <InfoItem
                    label="From"
                    value={release.title}
                    href={`/${releaseShortUrl ? getDynamicReleasePath(release)(releaseShortUrl) : getReleasePath(release)}`}
                    isPreviewRoute={isPreviewRoute}
                  />
                ) : (
                  <InfoItem label="Type" value={release.type} />
                )}
                {track ? (
                  <InfoItem
                    label="BPM"
                    value={"bpm" in track && track.bpm ? track.bpm : "—"}
                  />
                ) : (
                  <InfoItem label="Total length" value={formattedDuration} />
                )}
              </>
            )}
            <InfoItem label="Format" value={format} />
            {/* prevents /preview/[releaseShortUrl]/track/[trackShortUrl] page crash */}
            {isLegacyTrack && !isPreviewRoute && (
              <OneOfOneHolder
                id={getLegacyTrackOwner(track as RecordPageLegacyTrack)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
