// Components
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { DownloadMenu } from "@/components/dialogs/Download/DownloadMenu";
import { PlaybackButton } from "@/components/PlaybackButton";
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";

// Hooks
import { useUserIsSupporter } from "@/hooks/useUserIsSupporter";
import { useDownloadAudio } from "@/hooks/useAudioDownload";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { useMemo, useState } from "react";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { cn } from "@/utils/tailwind";

// Types
import type {
  PlayableCrTrackHasura,
  PlayableRecord,
  PlayableTrack,
} from "@/types/selectors";
import type { Address } from "viem";

const DownloadIcon = ({ title = "", size = 24 }) => (
  <Image
    alt={`Download ${title}`}
    src="/assets/icons/misc/download.svg"
    width={size}
    height={size}
    draggable="false"
  />
);

/**
 * returns the first track from a release that an artist is an collaborator on
 */
const getAppearsOnTrack = (
  releaseTracks: PlayableCrTrackHasura[],
  creatorId: Address,
): PlayableTrack | undefined => {
  return releaseTracks.find((x) =>
    (x as PlayableCrTrackHasura).collaborators?.some(
      (x) =>
        x.collaborator_id === creatorId &&
        x.type === Collaborator_Types_Enum.Artist,
    ),
  );
};

type GridItemButtonsProps = {
  trackOrRelease: PlayableRecord;
  queue: PlayableTrack[];
  isHoveringGridItem: boolean;
  showDownloadButton?: boolean;
  isAppearsOn?: boolean;
  creatorId?: Address;
};

export const GridItemButtons = ({
  trackOrRelease,
  queue,
  isHoveringGridItem,
  showDownloadButton,
  isAppearsOn,
  creatorId,
}: GridItemButtonsProps) => {
  const { downloading, download } = useDownloadAudio(trackOrRelease);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  const {
    track,
    title,
    queue: releaseTracks,
    isPlayable,
  } = flattenPlayableRecord(trackOrRelease);

  const userIsSupporter = useUserIsSupporter({ record: trackOrRelease });

  const playerTrack = useMemo(() => {
    // determine the track to first play for this grid item
    return (track ?? (isAppearsOn && creatorId))
      ? (getAppearsOnTrack(
          releaseTracks as PlayableCrTrackHasura[],
          creatorId as Address,
        ) ?? releaseTracks[0])
      : releaseTracks[0];
  }, [track, isAppearsOn, creatorId, releaseTracks]);

  // if we are displaying a single track within a release, do not lazily fetch more tracks
  // for collection grid items, we don't want to auto play other tracks from that release
  const lazilyFetchReleaseTracks = Boolean(!trackOrRelease.track);

  const {
    playerIsPlaying,
    itemIsLoading,
    isThisTrack,
    thisReleaseIsPlaying,
    handlePlayPauseToggle,
  } = useMusicPlayer({
    track: playerTrack,
    queue,
    lazilyFetchReleaseTracks,
  });

  const isPlaying = (thisReleaseIsPlaying || isThisTrack) && playerIsPlaying;
  const showPlaybackButton =
    (isHoveringGridItem || thisReleaseIsPlaying || isThisTrack) &&
    (isPlayable || userIsSupporter);

  return (
    <>
      <div
        className={cn(
          "absolute bottom-2 left-2",
          showPlaybackButton ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      >
        <PlaybackButton
          variant="artwork"
          size="gridItem"
          loading={itemIsLoading}
          playing={isPlaying}
          onClick={handlePlayPauseToggle}
        />
      </div>
      <div
        className={`absolute bottom-2 right-2 ${
          isHoveringGridItem && showDownloadButton
            ? "opacity-100"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <DropdownMenu
          open={isDownloadModalOpen}
          onOpenChange={setIsDownloadModalOpen}
        >
          <DropdownMenuTrigger asChild>
            <Button
              disabled={downloading}
              variant="icon"
              size="iconSmall"
              onClick={(e) => {
                e.preventDefault();
                setIsDownloadModalOpen(!isDownloadModalOpen);
              }}
            >
              <DownloadIcon title={title} />
            </Button>
          </DropdownMenuTrigger>
          <DownloadMenu download={download} />
        </DropdownMenu>
      </div>
    </>
  );
};
