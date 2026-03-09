// Components
import Image from "next/image";

// Utils
import { cn } from "@/utils/tailwind";

// Hooks
import { usePlayer } from "@/store/MusicPlayerContext";
import { useScrub } from "@/hooks/useScrub";

// Constants
import { IS_TAPE_FX_SCRUB_ENABLED } from "@/constants/env";

export const ScrubbableCoverArt: React.FC<{
  artworkSrc: string;
  artworkAlt: string;
}> = ({ artworkAlt, artworkSrc }) => {
  const { player } = usePlayer();
  const { playing, loading } = player;
  const { onMouseDown, imageRef } = useScrub();

  // todo- when scrubbing we want the cursor to stay grabbing even as they go away from the image
  return (
    <Image
      ref={imageRef}
      onMouseDown={onMouseDown}
      src={artworkSrc}
      draggable="false"
      width={44}
      height={44}
      alt={artworkAlt}
      style={
        IS_TAPE_FX_SCRUB_ENABLED
          ? { animationPlayState: "paused" }
          : { animationPlayState: playing ? "running" : "paused" }
      }
      className={cn(
        `aspect-square rounded-full object-cover transition-all select-none ${IS_TAPE_FX_SCRUB_ENABLED ? "cursor-grab active:cursor-grabbing" : ""}`,
        !loading && "animate-spin-slow",
      )}
    />
  );
};
