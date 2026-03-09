"use client";

// Components
import {
  TooltipProvider,
  TooltipContent,
  TooltipTrigger,
  Tooltip,
} from "@/components/ui/Tooltip";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import Link from "next/link";
import { PlaybackButton } from "@/components/PlaybackButton";

// Hooks
import { useLoginAndCheckout } from "@/hooks/useLoginAndCheckout";
import { useUserIsSupporter } from "@/hooks/useUserIsSupporter";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { usePageName } from "@/hooks/usePageName";
import { useSearchParams } from "next/navigation";

// Utils
import { getPreviewTrackPath, getShowCreator } from "@/utils/selectors/track";
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { cn } from "@/utils/tailwind";

// Constants
import {
  LEGACY_TRACK_PAGE,
  TRACK_PAGE,
  RELEASE_PREVIEW_PAGE,
  TRACK_PREVIEW_PAGE,
} from "@/constants/mixpanel";

// Types
import type { RecordPageRelease, RecordPageTrack } from "@/types/selectors";
import type { RELEASE_TYPE } from "@/constants/release";

type CreatorLinkProps = {
  name: string;
  handle: string;
  showComma: boolean;
  isLast?: boolean;
};

const CreatorLink = ({
  name,
  handle,
  showComma = false,
  isLast = false,
}: CreatorLinkProps) => (
  <Text
    variant="caption"
    className={cn(
      showComma && "mr-1",
      isLast ? "truncate" : "whitespace-nowrap",
    )}
  >
    <Link href={`/${handle}`} className="hover:underline">
      {name}
    </Link>
    {showComma && ", "}
  </Text>
);

type TrackItemProps = {
  order: number;
  track: RecordPageTrack;
  release?: RecordPageRelease;
  releaseShortUrl?: string;
};

export const TrackItem = ({
  releaseShortUrl,
  order,
  track,
  release,
}: TrackItemProps) => {
  const searchParams = useSearchParams();
  const hash = searchParams.get("hash") || "";

  const page = usePageName() ?? "";
  const isTrackPage = [TRACK_PAGE, LEGACY_TRACK_PAGE].includes(page);
  const isPreviewPage = [RELEASE_PREVIEW_PAGE, TRACK_PREVIEW_PAGE].includes(
    page,
  );

  const {
    title,
    path,
    formattedTrackDuration,
    creator,
    displayedCollaborators,
    collaborators,
    showCreator: _showCreator,
    isPlayable,
    dynamicPath,
    queue,
  } = flattenPlayableRecord({ track, release });

  const creatorToDisplay = isPreviewPage ? release?.creator : creator;
  const showCreator = isPreviewPage
    ? getShowCreator(
        release?.creator.is_label ?? false,
        displayedCollaborators?.length,
        release?.type as RELEASE_TYPE,
      )
    : _showCreator;

  const collaboratorsToDisplay = isPreviewPage
    ? collaborators
    : displayedCollaborators;

  const previewTrackUrl = getPreviewTrackPath({ hash, track, release });
  const trackPath = isPreviewPage
    ? previewTrackUrl
    : `/${dynamicPath && releaseShortUrl ? dynamicPath(releaseShortUrl) : path}`;

  const { playing, loading, isThisTrack, handlePlayPauseToggle } =
    useMusicPlayer({ track, queue, isSingleTrack: true });

  const isLoadingTrack = loading && isThisTrack; // ? can we use itemIsLoading from useMusicPlayer?
  const userIsSupporter = useUserIsSupporter({ record: { track } });

  const { buyRecord } = useLoginAndCheckout({ track, release });

  return (
    <div className="group flex items-center gap-5 rounded-xl transition-colors duration-100 ease-in-out 2xs:min-w-125 2xs:p-3 2xs:pr-5 sm:hover:bg-[var(--palette-secondary)]">
      <div className="flex shrink-0 items-center gap-x-3 2xs:gap-x-5">
        {isPlayable || userIsSupporter ? (
          <PlaybackButton
            playing={playing}
            loading={isLoadingTrack}
            onClick={handlePlayPauseToggle}
            size="xs"
            variant={playing ? "trackItemPlaying" : "trackItemPaused"}
          />
        ) : (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                {/* wrapping <div> is needed to prevent errors w/ using asChild */}
                <div>
                  <PlaybackButton
                    disabled
                    playing={playing}
                    loading={isLoadingTrack}
                    size="xs"
                    variant="trackItemPaused"
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent className="px-3 py-2">
                <Text className="text-sm">Purchase required to listen</Text>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}

        <Text
          variant="caption"
          className={cn(
            "w-4 shrink-0 text-center",
            isTrackPage ? "hidden" : "inline",
          )}
        >
          {order}
        </Text>
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex min-w-0 items-center gap-2">
          <Link className="min-w-0 max-w-full" href={trackPath}>
            <Text className="truncate hover:underline">{title}</Text>
          </Link>
          <Text className="hidden shrink-0 text-[var(--palette-muted-foreground)] 2xs:inline">
            {formattedTrackDuration}
          </Text>
        </div>
        <div className="flex min-w-0 overflow-hidden">
          {showCreator && creatorToDisplay && (
            <CreatorLink
              name={creatorToDisplay.name}
              handle={creatorToDisplay.handle}
              showComma={!!collaboratorsToDisplay?.length}
              isLast={!collaboratorsToDisplay?.length}
            />
          )}
          {collaboratorsToDisplay?.map((collaborator, i) => (
            <CreatorLink
              key={collaborator.id}
              name={collaborator.user.name}
              handle={collaborator.user.handle}
              showComma={i !== collaboratorsToDisplay.length - 1}
              isLast={i === collaboratorsToDisplay.length - 1}
            />
          ))}
        </div>
      </div>
      <Button
        onClick={buyRecord}
        variant="text"
        className={cn(
          "shrink-0 mr-3 2xs:mr-0 whitespace-nowrap transition-opacity duration-100 ease-in-out",
          isPreviewPage
            ? "hidden"
            : "inline xs:opacity-0 group-hover:xs:opacity-100",
        )}
      >
        buy
      </Button>
    </div>
  );
};
