// Hooks
import { useRef, useEffect, useState, useCallback } from "react";
import { usePlayer } from "@/store/MusicPlayerContext";
import { usePalette } from "@/store/PaletteContext";

// Utils
import { flattenPlayableTrack } from "@/utils/selectors/track";
import { setContext, captureException } from "@sentry/nextjs";
import { getArweaveGatewayUri } from "@/utils/links";
import WaveSurfer from "wavesurfer.js";
import { cn } from "@/utils/tailwind";

// Types
import type { Palette } from "@/types/color";

const getWaveformColors = (palette: Palette) => ({
  waveColor: palette.muted.DEFAULT,
  progressColor: palette.foreground.DEFAULT,
  cursorColor: palette.brand.DEFAULT,
});

interface WaveformScrubBarProps {
  isScrubbing: boolean;
  scrubTimePreview: number | null;
  setIsScrubbing: (isScrubbing: boolean) => void;
  setScrubTimePreview: (time: number | null) => void;
  setCurrentTimeElapsed: (time: number) => void;
}

export const WaveformScrubBar = ({
  isScrubbing,
  scrubTimePreview,
  setIsScrubbing,
  setScrubTimePreview,
  setCurrentTimeElapsed,
}: WaveformScrubBarProps) => {
  const { player, updateTimeElapsed } = usePlayer();
  const { duration, timeElapsed, track } = player;

  const [wavesurfer, setWavesurfer] = useState<WaveSurfer | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const parentRef = useRef<HTMLDivElement>(null);

  const [isWaveformReady, setIsWaveformReady] = useState(false);
  const [isWaveformLoading, setIsWaveformLoading] = useState(false);
  const [isTrackChanging, setIsTrackChanging] = useState(false);

  const { palette } = usePalette();

  // Adjust container width to be compatible with bar width
  useEffect(() => {
    const adjustContainerWidth = () => {
      if (parentRef.current && containerRef.current) {
        const barWidth = 2;
        const barGap = 1;
        const totalBarWidth = barWidth + barGap;
        const currentWidth = parentRef.current.offsetWidth;
        const adjustedWidth =
          Math.floor(currentWidth / totalBarWidth) * totalBarWidth;
        containerRef.current.style.width = `${adjustedWidth}px`;
      }
    };

    // Initial adjustment
    adjustContainerWidth();

    // Add resize listener
    const resizeObserver = new ResizeObserver(() => adjustContainerWidth());
    if (parentRef.current) resizeObserver.observe(parentRef.current);

    return () => resizeObserver.disconnect();
  }, []);

  // create/destroy wavesurfer on mount/unmount
  // biome-ignore lint/correctness/useExhaustiveDependencies: only run on mount
  useEffect(() => {
    // Set initial container width to ensure it's divisible by (barWidth + barGap)
    if (!containerRef.current) return;

    const barWidth = 2;
    const barGap = 1; // Half of barWidth
    const totalBarWidth = barWidth + barGap;
    const currentWidth = containerRef.current.offsetWidth;
    const adjustedWidth =
      Math.floor(currentWidth / totalBarWidth) * totalBarWidth;
    containerRef.current.style.width = `${adjustedWidth}px`;

    const { waveColor, progressColor, cursorColor } =
      getWaveformColors(palette);

    const ws = WaveSurfer.create({
      container: containerRef.current,
      height: 32,
      waveColor,
      progressColor,
      cursorColor,
      cursorWidth: 2,
      dragToSeek: false,
      autoCenter: false,
      barWidth: 2,
      barRadius: 15,
      normalize: true,
      fillParent: true,
      interact: false,
      hideScrollbar: true,
    });

    ws.on("ready", () => {
      ws.setVolume(0);
      setIsTrackChanging(false);
      setIsWaveformReady(true);
      setIsWaveformLoading(false);
    });

    ws.on("loading", (_progress) => {
      setIsWaveformLoading(true);
      setIsWaveformReady(false);
    });

    // TODO — show fallback scrub bar on error
    ws.on("error", (error) => {
      setIsWaveformLoading(false);
      setIsWaveformReady(false);
      setContext("wavesurfer error", { ws, track, duration, timeElapsed });
      captureException(error);
    });

    // ws.on("redrawcomplete", () => {
    //   console.log("Waveform data is ready");
    // });

    setWavesurfer(ws);
    return () => ws.destroy();
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: fixes waveform spike
  useEffect(() => {}, [wavesurfer]);

  // generate waveform when wavesurfer is ready and track changes
  useEffect(() => {
    if (wavesurfer && track) {
      setIsTrackChanging(true);
      const { audioSrc } = flattenPlayableTrack(track);

      // note: for some reason the cdn link fails to load some urls due to CORS issues, so we use
      // the arweave gateway uri directly here
      wavesurfer.load(
        track.ipfs_hash_lossy_audio ? audioSrc : getArweaveGatewayUri(audioSrc),
      );
    }
  }, [wavesurfer, track]);

  // update scrubber position when timeElapsed changes
  useEffect(() => {
    if (
      isWaveformReady &&
      wavesurfer &&
      Number.isFinite(timeElapsed) &&
      Number.isFinite(duration) &&
      duration > 0 &&
      !isScrubbing
    ) {
      const progress = timeElapsed / duration;
      wavesurfer.seekTo(progress);
      setScrubTimePreview(timeElapsed);
    }
  }, [
    timeElapsed,
    duration,
    isWaveformReady,
    wavesurfer,
    isScrubbing,
    setScrubTimePreview,
  ]);

  // update timeElapsed when waveform is clicked/dragged
  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (wavesurfer && containerRef.current) {
        setIsScrubbing(true);
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const seekPercentage = x / rect.width;
        wavesurfer.seekTo(seekPercentage);
        setScrubTimePreview(seekPercentage * duration);
      }
    },
    [wavesurfer, duration, setIsScrubbing, setScrubTimePreview],
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isScrubbing && wavesurfer && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = Math.min(Math.max(e.clientX - rect.left, 0), rect.width);
        const seekPercentage = x / rect.width;
        wavesurfer.seekTo(seekPercentage);
        setScrubTimePreview(seekPercentage * duration);
      }
    },
    [isScrubbing, wavesurfer, duration, setScrubTimePreview],
  );

  const handleMouseUp = useCallback(() => {
    if (isScrubbing && scrubTimePreview) {
      setIsScrubbing(false);
      updateTimeElapsed(scrubTimePreview);
      setCurrentTimeElapsed(scrubTimePreview);
    }
  }, [
    isScrubbing,
    scrubTimePreview,
    setIsScrubbing,
    updateTimeElapsed,
    setCurrentTimeElapsed,
  ]);

  // add mouseup listener
  useEffect(() => {
    document.addEventListener("mouseup", handleMouseUp);
    return () => document.removeEventListener("mouseup", handleMouseUp);
  }, [handleMouseUp]);

  // add mousemove listener
  useEffect(() => {
    if (isScrubbing) {
      document.addEventListener("mousemove", handleMouseMove);
      return () => document.removeEventListener("mousemove", handleMouseMove);
    }
  }, [isScrubbing, handleMouseMove]);

  // Update waveform colors when palette changes
  useEffect(() => {
    if (wavesurfer && isWaveformReady) {
      const { waveColor, progressColor, cursorColor } =
        getWaveformColors(palette);
      wavesurfer.setOptions({ waveColor, progressColor, cursorColor });
    }
  }, [palette, wavesurfer, isWaveformReady]);

  return (
    <div ref={parentRef} className="w-full overflow-hidden">
      <div
        id="waveform"
        ref={containerRef}
        className={cn(
          "select-none px-1",
          "transition-opacity duration-300",
          isScrubbing ? "cursor-grabbing" : "cursor-pointer",
          (isWaveformLoading || isTrackChanging || !isWaveformReady) &&
            "opacity-0",
        )}
        onMouseDown={handleMouseDown}
      />
    </div>
  );
};
