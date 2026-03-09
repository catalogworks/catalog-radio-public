// Hooks
import { useRef, useCallback, useEffect, useState, useContext } from "react";
import { useTapeFXMessages } from "./useTapeFXMessages";

// Context
import { MusicPlayerContext } from "@/store/MusicPlayerContext";

// Constants for scrubbing parameters
const BASE_FINAL_SMOOTH = 0.999;
const MAX_FINAL_SMOOTH = 0.999999;

const BASE_SCRUB_WIDTH = 1 * 0.006;
const MAX_SCRUB_WIDTH = 3 * 0.045;

const BASE_VACTROL_SMOOTH = 10;
const MAX_VACTROL_SMOOTH = 20;

const BASE_SCRUB_SMOOTH = 0.999;
const MAX_SCRUB_SMOOTH = 0.9999999;

const SPEED_THRESHOLDS = {
  SCRATCH: 80, // pixels/sec
  REWIND: 400, // pixels/sec
  FAST_REWIND: 800, // pixels/sec
};

const PLAYBACK_RATES = {
  SCRATCH: 0.125,
  REWIND: -2,
  FAST_REWIND: -8,
};

type SpeedMode = "scratch" | "rewind" | "fast_rewind";

const detectSpeedMode = (deltaY: number, timeElapsed: number): SpeedMode => {
  // Convert to pixels per second
  const speed = Math.abs(deltaY) * (1000 / Math.max(timeElapsed, 16));

  if (speed > SPEED_THRESHOLDS.FAST_REWIND) return "fast_rewind";
  if (speed > SPEED_THRESHOLDS.REWIND) return "rewind";
  return "scratch";
};

export const useScrub = () => {
  const imageRef = useRef<HTMLImageElement>(null);

  // mouse interaction state varaibles
  const [isDragging, setIsDragging] = useState(false);
  const referencePtMouseY = useRef(0);
  const direction = useRef(1);
  const lastTimeStamp = useRef(0);
  const lastSmoothness = useRef(0.1);

  const { playbackPosition } = useContext(MusicPlayerContext);

  useTapeFXMessages(imageRef, isDragging);

  const {
    isTapeFxScrubEnabled,
    updateParameterFromCache,
    setPlaybackRateSmoothness,
    setPlaybackRate,
  } = useContext(MusicPlayerContext);

  // executes a scrubbing action
  const executeScrub = useCallback(
    (value: number, smoothing: number) => {
      if (!isTapeFxScrubEnabled) return;

      // TODO - check the math which seems like a happy accident
      updateParameterFromCache(
        "scrubWidth",
        value *
          (BASE_SCRUB_WIDTH + (MAX_SCRUB_WIDTH - BASE_SCRUB_WIDTH) * smoothing),
      );

      updateParameterFromCache("scrub", 1);

      updateParameterFromCache(
        "vactrolSmooth",
        scale(smoothing, BASE_VACTROL_SMOOTH, MAX_VACTROL_SMOOTH),
      );

      updateParameterFromCache(
        "maxFinalSmooth",
        Math.min(0.9999, scale(smoothing, BASE_FINAL_SMOOTH, MAX_FINAL_SMOOTH)),
      );

      updateParameterFromCache(
        "scrubSmooth",
        Math.abs(value) > 10
          ? 0.999999
          : scale(smoothing, BASE_SCRUB_SMOOTH, MAX_SCRUB_SMOOTH),
      );
    },
    [isTapeFxScrubEnabled, updateParameterFromCache],
  );

  const onMouseDown = useCallback(
    (event: React.MouseEvent<HTMLImageElement, MouseEvent>) => {
      if (!isTapeFxScrubEnabled || !imageRef.current) return;

      const rect = imageRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      direction.current = x < imageRef.current.offsetWidth * 0.5 ? -1 : 1;

      setIsDragging(true);
      referencePtMouseY.current = event.clientY;
      lastTimeStamp.current = performance.now();

      // Immediate response on grab
      setPlaybackRateSmoothness(0.1, 0);
      setPlaybackRate(PLAYBACK_RATES.SCRATCH, 0);
    },
    [isTapeFxScrubEnabled],
  );

  useEffect(() => {
    if (!isTapeFxScrubEnabled) return;

    let consistentModeCounter = 0;
    let currentMode: SpeedMode = "scratch";
    let lastDirection = 0;
    const modes: SpeedMode[] = [];
    let timeout: NodeJS.Timeout | undefined;

    const handleMouseMove = (event: MouseEvent) => {
      if (!isDragging) return;

      const currentTime = performance.now();
      const timeElapsed = currentTime - lastTimeStamp.current;
      let deltaY = event.clientY - referencePtMouseY.current;

      const currentDirection = deltaY < 0 ? -1 : deltaY > 0 ? 1 : lastDirection;

      if (currentDirection !== lastDirection) {
        consistentModeCounter = 0;
        modes.length = 0;
      } else {
        // track consistent directional movement
        consistentModeCounter++;
      }

      lastDirection = currentDirection;

      // Speed mode detection
      const newMode = detectSpeedMode(deltaY, timeElapsed);

      modes.push(newMode);

      if (newMode !== currentMode) {
        currentMode = newMode;
      }

      // Mode-specific handling of movement
      let smoothness = 0.1;
      let playbackRate = 0.125;
      if (consistentModeCounter > 8) {
        // use is consistently moving in one direction
        // About 83ms at 60fps
        switch (currentMode) {
          case "scratch":
            smoothness = mix(
              Math.abs(deltaY) < 10 && consistentModeCounter < 15 ? 0.2 : 0.85,
              lastSmoothness.current,
              0.5,
            );
            if (consistentModeCounter > 15) {
              // after some consistent movement we switch to playback rate rewind/ffwd
              playbackRate = currentDirection * (direction.current * 2);
              setPlaybackRateSmoothness(0.9999);
              deltaY *= 0.05;
            }
            break;
          case "rewind":
            smoothness = mix(0.9, lastSmoothness.current, 0.5);
            if (consistentModeCounter > 15) {
              // after some consistent movement we switch to playback rate rewind/ffwd
              playbackRate = currentDirection * (direction.current * 4);
              setPlaybackRateSmoothness(0.9999);
              deltaY *= 0.05;
            }
            break;
          case "fast_rewind":
            smoothness = mix(
              consistentModeCounter < 15 ? 0.85 : 0.99,
              lastSmoothness.current,
              0.5,
            );
            deltaY *= 4;
            if (consistentModeCounter > 15) {
              // after some consistent movement we switch to playback rate rewind/ffwd
              playbackRate = currentDirection * direction.current * 8;
              setPlaybackRateSmoothness(0.9999);
              deltaY *= 0.05;
            }
            break;
        }
      }

      if (playbackRate === 0.125) {
        setPlaybackRateSmoothness(0.99);
      }

      if (playbackRate !== 0) setPlaybackRate(playbackRate);

      // Apply movement
      const movementScale = currentMode === "scratch" ? 8.0 : 0.5;
      const unclampedScrubAmount = deltaY * direction.current * movementScale;
      const scrubAmount = Math.max(-200, Math.min(200, unclampedScrubAmount));
      executeScrub(scrubAmount, smoothness);

      lastSmoothness.current = smoothness;

      if (timeout) {
        clearTimeout(timeout);
        timeout = undefined;
      }
      if (Math.abs(deltaY) === 0 && noRecentFastRewind()) {
        // try to catch the end of a gesture, and immediately snap it back into place (i.e. very little smoothing)
        timeout = setTimeout(() => {
          updateParameterFromCache("maxFinalSmooth", 0.997, 0.001);
          setPlaybackRateSmoothness(0.99);
          setPlaybackRate(0.125);
        }, 8);
      }

      // Store references
      referencePtMouseY.current = event.clientY;
      lastTimeStamp.current = currentTime;
    };

    const noRecentFastRewind = () => {
      return (
        !modes.slice(modes.length - 3).includes("fast_rewind") ||
        consistentModeCounter < 10
      );
    };

    const handleMouseUp = () => {
      if (!isDragging) return;

      setIsDragging(false);

      // in 2ms set playback rate to 1
      setPlaybackRate(1, 0.002);

      if (timeout) {
        clearTimeout(timeout);
        timeout = undefined;
      }

      if (noRecentFastRewind()) {
        // quick return to normal playback
        updateParameterFromCache("scrubSmooth", BASE_SCRUB_SMOOTH);
        updateParameterFromCache("vactrolSmooth", BASE_VACTROL_SMOOTH);
        updateParameterFromCache("maxFinalSmooth", BASE_FINAL_SMOOTH);
        setPlaybackRateSmoothness(0.9, 0.002);
      } else {
        // SELECTA!!! (up the smoothing parameters for the scrub by a lot)
        const scrubAmount =
          Math.max(100, playbackPosition.current / 4000) *
          lastDirection *
          direction.current;

        executeScrub(scrubAmount, 1);
        setPlaybackRateSmoothness(0.999, 0.002);
      }

      // reset playback rate smoothness to default value
      // TODO - use default defined in tape.zen
      setPlaybackRateSmoothness(0.99986, 0.1);

      consistentModeCounter = 0;
      currentMode = "scratch";
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, direction, executeScrub, isTapeFxScrubEnabled]);

  return {
    imageRef,
    scrub: executeScrub,
    onMouseDown,
    isDragging,
  };
};

const scale = (val: number, min: number, max: number) =>
  min + (max - min) * val;

const mix = (a: number, b: number, interp: number) =>
  a * interp + b * (1 - interp);
