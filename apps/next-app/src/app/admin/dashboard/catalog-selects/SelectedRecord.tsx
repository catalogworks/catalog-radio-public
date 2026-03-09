"use client";

// Components
import { Text, textVariants } from "@/components/ui/Typography";
import { Spinner } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";
import { PlaybackButton } from "@/components/PlaybackButton";
import { Avatar } from "@/components/Avatar/Avatar";
import { Tag } from "@/components/Tag";

// Utils
import {
  flattenPlayableRecord,
  getRecordTags,
  getRecordVisibility,
} from "@/utils/selectors/record";
import { trackClientEvent } from "@/utils/events/client";
import { getOptimizedImageUrl } from "@/utils/images";
import { removeSelectedRecord } from "@/utils/admin";
import { getTracksText } from "@/utils/strings";
import { cn } from "@/utils/tailwind";
import { toast } from "sonner";

// Hooks
import { useUserIsSupporter } from "@/hooks/useUserIsSupporter";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { usePageName } from "@/hooks/usePageName";
import { useUser } from "@/store/UserContext";
import { useState } from "react";

// Constants
import {
  ADMIN_CATALOG_SELECTS_PAGE,
  LINK_CLICKED,
  CATALOG_SELECTS,
  type MixpanelPage,
} from "@/constants/mixpanel";

// Types
import type {
  CatalogSelectsRecord,
  PlayableRecord,
  PlayableTrack,
  RecordWithTags,
  RecordWithVisibility,
} from "@/types/selectors";
import type { EventUser } from "@/types/users";

type SelectedRecordProps = {
  record: CatalogSelectsRecord;
  queue: PlayableTrack[];
  showAdminButtons?: boolean;
  page: MixpanelPage;
  index?: number;
};

export const SelectedRecord = ({
  record,
  queue,
  showAdminButtons,
  page,
  index,
}: SelectedRecordProps) => {
  const [isHovering, setIsHovering] = useState(false);
  const [removingRecord, setRemovingRecord] = useState(false);

  const { jwt } = useUser();

  const {
    title,
    artworkSrc,
    artworkAlt,
    path,
    creator,
    collaborators,
    displayedCollaborators,
    showCreator,
    releaseType,
    numTracks,
    isPlayable,
  } = flattenPlayableRecord(record as PlayableRecord);

  const tags = getRecordTags(record as RecordWithTags);
  const genre = record.release?.release_genre;
  const type = record.track ? "Track" : releaseType;
  const hidden = getRecordVisibility(record as RecordWithVisibility);

  const selectedBy = record.selected_by_user;

  // @ts-ignore // TODO — fix selector types
  const userIsSupporter = useUserIsSupporter({ record });

  const {
    playerIsPlaying,
    itemIsLoading,
    isThisTrack,
    thisReleaseIsPlaying,
    handlePlayPauseToggle,
  } = useMusicPlayer({
    track: record.track ?? record.release?.tracks[0].track,
    queue,
    lazilyFetchReleaseTracks: Boolean(!record.track),
  });

  const isPlaying = (thisReleaseIsPlaying || isThisTrack) && playerIsPlaying;
  const showPlaybackButton =
    (isHovering || thisReleaseIsPlaying || isThisTrack) &&
    (isPlayable || userIsSupporter);

  const optimizedArtworkSrc = getOptimizedImageUrl({
    imageUri: artworkSrc,
    options: { width: 500, height: 500 },
  });

  const removeRecord = async () => {
    if (!jwt) return toast.error("Login to remove a record");
    setRemovingRecord(true);
    await removeSelectedRecord(record.id, jwt);
    setRemovingRecord(false);
  };

  const isOnAdminPage = usePageName() === ADMIN_CATALOG_SELECTS_PAGE;

  const trackRecordClick = () => {
    if (isOnAdminPage) return;
    trackClientEvent(LINK_CLICKED, {
      type: "record",
      path: `/${path}`,
      ...record,
      creator,
      collaborators,
      page,
      location: CATALOG_SELECTS,
    });
  };

  const trackProfileClick = (user: EventUser) => {
    if (isOnAdminPage) return;
    trackClientEvent(LINK_CLICKED, {
      type: "profile",
      path: `/${user.handle}`,
      profile: user,
      page,
      location: CATALOG_SELECTS,
    });
  };

  return (
    <div
      className={cn(
        isOnAdminPage && index === 17 && "border border-brand",
        isOnAdminPage && index === 23 && "border border-destructive",
        "flex flex-col gap-2",
      )}
    >
      <div
        className="relative"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <Link href={`/${path}`} onClick={trackRecordClick} passHref>
          <Image
            src={optimizedArtworkSrc}
            alt={artworkAlt}
            width={300}
            height={300}
            draggable={false}
            quality={100}
            className="aspect-square h-auto w-full cursor-pointer select-none rounded-md object-cover active:opacity-80"
          />
        </Link>
        <PlaybackButton
          variant="artwork"
          size="gridItem"
          loading={itemIsLoading}
          playing={isPlaying}
          onClick={handlePlayPauseToggle}
          className={cn(
            !showPlaybackButton && "hidden",
            "absolute bottom-2 left-2",
          )}
        />
        {showAdminButtons && isHovering && (
          <>
            {selectedBy && (
              <Avatar
                userId={selectedBy.id}
                username={selectedBy.handle}
                src={selectedBy.picture_uri}
                className="absolute right-2 top-2"
              />
            )}
            <Button
              onClick={removeRecord}
              disabled={removingRecord}
              variant="icon"
              className="absolute bottom-2 right-2"
            >
              {removingRecord ? (
                <Spinner />
              ) : (
                <Image
                  src="/assets/icons/misc/trash-red.svg"
                  alt="Remove selected record"
                  width={16}
                  height={16}
                />
              )}
            </Button>
          </>
        )}
      </div>
      <div className="flex flex-col">
        <div className="flex items-center justify-between">
          <Link
            href={`/${path}`}
            onClick={trackRecordClick}
            className={cn(
              textVariants({ variant: "text" }),
              "inline-block w-fit max-w-full truncate hover:underline",
            )}
          >
            {title}
          </Link>
          {hidden && (
            <Image
              src="/assets/icons/misc/lock.svg"
              alt="Private record"
              width={20}
              height={20}
            />
          )}
        </div>
        <div className="-mt-1 truncate text-muted-foreground">
          {showCreator && (
            <Link
              href={`/${creator.handle}`}
              onClick={() => trackProfileClick(creator)}
              className={cn(
                textVariants({ variant: "caption" }),
                "hover:underline",
              )}
            >
              {creator.name}
            </Link>
          )}
          {displayedCollaborators?.map(({ user }, i) => (
            <Text variant="caption" key={user.id}>
              {(!creator.isLabel || i !== 0) && ", "}
              <Link
                href={`/${user.handle}`}
                onClick={() => trackProfileClick(user)}
                className="hover:underline"
              >
                {user.name}
              </Link>
            </Text>
          ))}
        </div>
        <Text variant="textSmallCaps">
          {type} • {`${numTracks} ${getTracksText(numTracks)}`}
        </Text>
        <Text variant="caption" className="line-clamp-3">
          {!!genre && (
            <Tag
              tag={genre}
              page={page}
              location={CATALOG_SELECTS}
              showComma
              className="hover:text-primary-hover"
            />
          )}
          {tags.map((tag, i) => (
            <Tag
              key={tag.id}
              tag={tag}
              page={page}
              location={CATALOG_SELECTS}
              showComma={i !== tags.length - 1}
              className="hover:text-primary-hover"
            />
          ))}
        </Text>
      </div>
    </div>
  );
};
