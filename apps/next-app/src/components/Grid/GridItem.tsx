// Components
import { Text } from "@/components/ui/Typography";
import Image from "next/image";
import Link from "next/link";
import { GridItemButtons } from "./GridItemButtons";
import { RecordArtists } from "./RecordArtists";

// Hooks
import { useState } from "react";

// Utils
import { getIsTrackRemovedFromRelease } from "@/utils/selectors/track";
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { constructReferralLink } from "@/utils/referralRewards";
import { getOptimizedImageUrl } from "@/utils/images";

// Types
import type {
  GridItem as GridItemType,
  GridRelease,
  GridTrack,
  PlayableRecord,
  PlayableTrack,
  UserProfile,
} from "@/types/selectors";
import type { Address } from "viem";

type ProcessGridItemsProps = {
  records: GridItemType[];
  queue: PlayableTrack[];
  canDownload?: boolean;
  isOwner?: boolean;
  isAppearsOn?: boolean;
  creatorId?: Address;
  referrer?: UserProfile;
};

export const processGridItems = ({
  referrer,
  records,
  queue,
  canDownload = false,
  isOwner,
  isAppearsOn,
  creatorId,
}: ProcessGridItemsProps) => {
  // Only show archived collected tracks if the logged in user is viewing their profile
  return records
    .filter((item) => {
      if (!item) return false;
      const isRelease = "tracks" in item;
      if (isRelease) return true;
      const isRemovedFromRelease = getIsTrackRemovedFromRelease(item);
      return !isRemovedFromRelease || (isRemovedFromRelease && isOwner);
    })
    .map((item) => {
      if (!item) return null;
      const isRelease = "tracks" in item;
      const trackOrRelease = isRelease
        ? { release: item as GridRelease }
        : { track: item as GridTrack };

      return (
        <GridItem
          key={item.id}
          canDownload={canDownload}
          referrer={referrer}
          queue={queue}
          trackOrRelease={trackOrRelease}
          isAppearsOn={isAppearsOn}
          creatorId={creatorId}
        />
      );
    });
};

type GridItemProps = {
  trackOrRelease: PlayableRecord;
  canDownload: boolean;
  queue: PlayableTrack[];
  isAppearsOn?: boolean;
  creatorId?: Address;
  referrer?: UserProfile;
};

const GridItem = ({
  trackOrRelease,
  canDownload,
  queue,
  isAppearsOn,
  creatorId,
  referrer,
}: GridItemProps) => {
  const [isHovering, setIsHovering] = useState(false);

  const { title, artworkSrc, artworkAlt, path } =
    flattenPlayableRecord(trackOrRelease);

  const optimizedArtworkURL = getOptimizedImageUrl({
    imageUri: artworkSrc,
    options: { width: 500, height: 500 },
  });

  return (
    <div className="flex flex-col gap-2">
      <div
        className="relative"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <Link href={constructReferralLink(`/${path}`, referrer)}>
          <Image
            src={optimizedArtworkURL}
            alt={artworkAlt}
            width={200}
            height={200}
            draggable={false}
            className="aspect-square w-full shrink-0 cursor-pointer select-none rounded-md object-cover active:opacity-80"
          />
        </Link>
        <GridItemButtons
          isAppearsOn={isAppearsOn}
          creatorId={creatorId}
          trackOrRelease={trackOrRelease}
          queue={queue}
          showDownloadButton={isHovering && canDownload}
          isHoveringGridItem={isHovering}
        />
      </div>
      <div className="flex flex-col">
        <Link
          href={constructReferralLink(`/${path}`, referrer)}
          className="inline-block w-fit max-w-full"
        >
          <Text className="truncate hover:underline">{title}</Text>
        </Link>
        <RecordArtists referrer={referrer} record={trackOrRelease} />
      </div>
    </div>
  );
};
