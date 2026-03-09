"use client";

// Components
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { PlaybackButton } from "@/components/PlaybackButton";
import { ImageLightbox } from "./ImageLightbox";
import { ArtworkImage } from "./ArtworkImage";

// Hooks
import { useUserIsSupporter } from "@/hooks/useUserIsSupporter";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";
import { useState } from "react";

// Utils
import { cn } from "@/utils/tailwind";

// Types
import type { PlayableRelease, PlayableTrack } from "@/types/selectors";

type ArtworkCoverProps = {
  optimizedArtworkSrc: string;
  artworkSrc: string;
  artworkAlt: string;
  release?: PlayableRelease;
  queue: PlayableTrack[];
  isPlayable: boolean;
};

export const ArtworkCover = ({
  optimizedArtworkSrc,
  artworkSrc,
  artworkAlt,
  release,
  queue,
  isPlayable,
}: ArtworkCoverProps) => {
  const [isHoveringArtwork, setIsHoveringArtwork] = useState(false);
  const [showMobilePlaybackButton, setShowMobilePlaybackButton] =
    useState(true);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const userIsSupporter = useUserIsSupporter({
    // @ts-ignore // TODO — fix selector types
    record: { track: queue[0], release },
  });

  const {
    playerIsPlaying,
    loading,
    thisReleaseIsPlaying,
    handlePlayPauseToggle,
  } = useMusicPlayer({ track: queue[0], queue });

  const isPlaying = thisReleaseIsPlaying && playerIsPlaying;
  const isLoading = thisReleaseIsPlaying && loading;

  const handleTogglePlay = () => {
    showMobilePlaybackButton && setShowMobilePlaybackButton(false);
    handlePlayPauseToggle();
  };

  const showDesktopPlaybackButton = isHoveringArtwork || playerIsPlaying;
  const playbackEnabled = isPlayable || userIsSupporter;

  return (
    <>
      <div
        onMouseEnter={() => setIsHoveringArtwork(true)}
        onMouseLeave={() => setIsHoveringArtwork(false)}
        className={cn(
          "relative flex aspect-square w-full shrink-0 items-center justify-center overflow-hidden rounded-lg 2xs:h-[250px] 2xs:w-[250px] 2xl:h-75 2xl:w-75",
          playbackEnabled && "cursor-pointer",
        )}
      >
        <ArtworkImage src={optimizedArtworkSrc} alt={artworkAlt} />

        {playbackEnabled && (
          <div
            className={cn(
              "absolute",
              showDesktopPlaybackButton
                ? "hidden place-content-center 2xs:inline"
                : showMobilePlaybackButton
                  ? "bottom-4 left-4 2xs:hidden"
                  : "hidden",
            )}
          >
            <PlaybackButton
              playing={isPlaying}
              loading={isLoading}
              onClick={handleTogglePlay}
              size={showDesktopPlaybackButton ? "lg" : "xl"}
              variant={showDesktopPlaybackButton ? "artwork" : "mobileArtwork"}
            />
          </div>
        )}

        <div
          className={cn(
            "absolute bottom-2 right-2 hidden",
            isHoveringArtwork && "md:block",
          )}
        >
          <Button
            variant="icon"
            size="iconXtraSmall"
            className="bg-background bg-opacity-60 backdrop-blur-sm hover:bg-opacity-70"
            onClick={() => setIsLightboxOpen(true)}
          >
            <Image
              alt="Expand artwork"
              src="/assets/icons/misc/expand.svg"
              width={18}
              height={18}
              className="select-none"
              draggable="false"
            />
          </Button>
        </div>
      </div>

      <ImageLightbox
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        imageSrc={artworkSrc}
        imageAlt={artworkAlt}
      />
    </>
  );
};
