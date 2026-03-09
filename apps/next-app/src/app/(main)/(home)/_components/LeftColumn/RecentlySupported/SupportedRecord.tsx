// Components
import { Text, textVariants } from "@/components/ui/Typography";
import Image from "next/image";
import Link from "next/link";
import { PlaybackButton } from "@/components/PlaybackButton";
import { Supporter } from "./Supporter";
import { motion } from "motion/react";

// Hooks
import { useUserIsSupporter } from "@/hooks/useUserIsSupporter";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { useState } from "react";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { trackClientEvent } from "@/utils/events/client";
import { getOptimizedImageUrl } from "@/utils/images";
import { truncateAddress } from "@/utils/strings";
import { cn } from "@/utils/tailwind";
import { constructReferralLink } from "@/utils/referralRewards";

// Constants
import {
  HOME_PAGE,
  LINK_CLICKED,
  RECENTLY_SUPPORTED,
} from "@/constants/mixpanel";

// Types
import type { PlayableTrack, RecentlySupportedRecord } from "@/types/selectors";
import type { EventUser } from "@/types/users";
import type { Address } from "viem";

type SupportedRecordProps = {
  purchase: RecentlySupportedRecord;
  queue: PlayableTrack[];
  index: number;
};

export const SupportedRecord = ({
  purchase,
  queue,
  index,
}: SupportedRecordProps) => {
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
  } = flattenPlayableRecord(purchase);

  const {
    playerIsPlaying,
    itemIsLoading,
    isThisTrack,
    thisReleaseIsPlaying,
    handlePlayPauseToggle,
  } = useMusicPlayer({
    track: purchase.track ?? purchase.release?.tracks[0]?.track,
    queue,
    lazilyFetchReleaseTracks: Boolean(!purchase.track),
  });

  const userIsSupporter = useUserIsSupporter({ record: purchase });

  const isPlaying = (thisReleaseIsPlaying || isThisTrack) && playerIsPlaying;
  const showPlaybackButton =
    (isHovering || thisReleaseIsPlaying || isThisTrack) &&
    (isPlayable || userIsSupporter);

  const optimizedArtworkSrc = getOptimizedImageUrl({
    imageUri: artworkSrc,
    options: { width: 500, height: 500 },
  });

  const { recipient_user } = purchase;

  // format supporter object
  const supporter = {
    id: (recipient_user?.id ?? purchase.recipient) as Address,
    referral_code: (recipient_user?.referral_code ??
      purchase.recipient_user?.referral_code) as Address,
    name:
      recipient_user?.name ?? truncateAddress(purchase.recipient as Address),
    handle: recipient_user?.handle ?? (purchase.recipient as Address),
    picture_uri: recipient_user?.picture_uri,
  };

  const path = `${recordPath}?ref=${supporter.referral_code}`;

  const trackRecordClick = () => {
    trackClientEvent(LINK_CLICKED, {
      type: "record",
      path: `/${path}`,
      ...purchase,
      creator,
      collaborators,
      page: HOME_PAGE,
      location: RECENTLY_SUPPORTED,
    });
  };

  const trackProfileClick = (user: EventUser) => {
    trackClientEvent(LINK_CLICKED, {
      type: "profile",
      path: `/${user.handle}`,
      profile: user,
      page: HOME_PAGE,
      location: RECENTLY_SUPPORTED,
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
              href={constructReferralLink(`/${creator.handle}`, supporter)}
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
                href={constructReferralLink(`/${user.handle}`, supporter)}
                onClick={() => trackProfileClick(user)}
                className="w-fit max-w-full hover:underline"
              >
                {user.name}
              </Link>
            </Text>
          ))}
        </div>
        <Supporter
          supporter={supporter}
          trackProfileClick={trackProfileClick}
        />
      </div>
    </motion.div>
  );
};
