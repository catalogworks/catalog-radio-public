// Components
import { Text, textVariants } from "@/components/ui/Typography";
import Image from "next/image";
import Link from "next/link";
import { PlaybackButton } from "@/components/PlaybackButton";
import { Listener } from "./Listener";
import { motion } from "motion/react";

// Hooks
import { useUserIsSupporter } from "@/hooks/useUserIsSupporter";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { useState } from "react";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { trackClientEvent } from "@/utils/events/client";
import { getOptimizedImageUrl } from "@/utils/images";
import { cn } from "@/utils/tailwind";
import { constructReferralLink } from "@/utils/referralRewards";

// Constants
import { HOME_PAGE, LINK_CLICKED } from "@/constants/mixpanel";

// Types
import type {
  PlayableTrack,
  WhatPeopleAreListeningToRecord,
} from "@/types/selectors";
import type { EventUser } from "@/types/users";

const WHAT_PEOPLE_ARE_LISTENING_TO = "What people are listening to";

type ListeningRecordProps = {
  listening: WhatPeopleAreListeningToRecord;
  queue: PlayableTrack[];
  index: number;
};

export const ListeningRecord = ({
  listening,
  queue,
  index,
}: ListeningRecordProps) => {
  const [isHovering, setIsHovering] = useState(false);

  const {
    title,
    artworkSrc,
    artworkAlt,
    creator,
    collaborators,
    displayedCollaborators,
    showCreator,
    path: recordPath,
    isPlayable,
  } = flattenPlayableRecord(listening);

  const {
    playerIsPlaying,
    itemIsLoading,
    isThisTrack,
    thisReleaseIsPlaying,
    handlePlayPauseToggle,
  } = useMusicPlayer({
    track: listening.track ?? listening.release?.tracks[0]?.track,
    queue,
    lazilyFetchReleaseTracks: Boolean(!listening.track),
  });

  const userIsSupporter = useUserIsSupporter({ record: listening });

  const isPlaying = (thisReleaseIsPlaying || isThisTrack) && playerIsPlaying;
  const showPlaybackButton =
    (isHovering || thisReleaseIsPlaying || isThisTrack) &&
    (isPlayable || userIsSupporter);

  const optimizedArtworkSrc = getOptimizedImageUrl({
    imageUri: artworkSrc,
    options: { width: 256, height: 256 },
  });

  const { listener_user } = listening;

  // format listener object
  const listener = listener_user
    ? {
        id: listener_user.id,
        referral_code: listener_user.referral_code,
        name: listener_user.name,
        handle: listener_user.handle,
        picture_uri: listener_user.picture_uri,
      }
    : null;

  const path = listener?.referral_code
    ? `${recordPath}?ref=${listener.referral_code}`
    : recordPath;

  const trackRecordClick = () => {
    trackClientEvent(LINK_CLICKED, {
      type: "record",
      path: `/${path}`,
      ...listening,
      creator,
      collaborators,
      page: HOME_PAGE,
      location: WHAT_PEOPLE_ARE_LISTENING_TO,
    });
  };

  const trackProfileClick = (user: EventUser) => {
    trackClientEvent(LINK_CLICKED, {
      type: "profile",
      path: `/${user.handle}`,
      profile: user,
      page: HOME_PAGE,
      location: WHAT_PEOPLE_ARE_LISTENING_TO,
    });
  };

  return (
    <motion.div
      layout="position"
      className={
        index === 5
          ? "flex w-2/5 flex-shrink-0 flex-col gap-2 sm:w-auto sm:hidden min-[1450px]:flex"
          : "flex w-2/5 flex-shrink-0 flex-col gap-2 sm:w-auto"
      }
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        layout: { duration: 0.3, ease: "easeInOut" },
        opacity: { duration: 0.3, ease: "easeInOut" },
      }}
    >
      <div className="flex flex-col gap-2">
        <div
          className="relative"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          <Link href={`/${path}`} onClick={trackRecordClick} passHref>
            <Image
              src={optimizedArtworkSrc}
              alt={artworkAlt}
              width={131}
              height={131}
              draggable={false}
              className="aspect-square w-full shrink-0 cursor-pointer select-none rounded-md object-cover active:opacity-80"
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
        </div>
        <div className="flex flex-col gap-1">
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
          <div className="-mt-1 truncate text-muted-foreground">
            {showCreator && (
              <Link
                href={
                  listener?.referral_code
                    ? constructReferralLink(`/${creator.handle}`, listener)
                    : `/${creator.handle}`
                }
                onClick={() => trackProfileClick(creator)}
                className={cn(
                  textVariants({ variant: "caption" }),
                  "hover:underline w-fit max-w-full",
                )}
              >
                {creator.name}
              </Link>
            )}
            {displayedCollaborators?.map(({ user }, i) => (
              <Text variant="caption" key={user.id}>
                {(!creator.isLabel || i !== 0) && ", "}
                <Link
                  href={
                    listener?.referral_code
                      ? constructReferralLink(`/${user.handle}`, listener)
                      : `/${user.handle}`
                  }
                  onClick={() => trackProfileClick(user)}
                  className="w-fit max-w-full hover:underline"
                >
                  {user.name}
                </Link>
              </Text>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
