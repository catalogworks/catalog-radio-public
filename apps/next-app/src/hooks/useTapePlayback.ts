// Types
// @ts-ignore
import type { Howl } from "@catalogworks/howler";

// Hooks
import { useCallback, useRef } from "react";

const SMOOTH_PLAYBACK = 0.99975;
const NORMAL_PLAYBACK = 0.5;

// Hook responsible for starting & stopping Tape FX playback via the AudioWorklet
export const useTapePlayback = (
  howl: Howl | null,
  updateParameterFromCache: (
    name: string,
    value: number,
    time?: number,
  ) => void,
  isTapeFxEnabled: boolean,
  isTapeFxScrubEnabled: boolean,
) => {
  const playbackPositionOffset = useRef(0);
  const playbackPosition = useRef(0);
  const seekPoint = useRef(0);
  const loadNewTrackScheduled = useRef(false);
  const storedPlaybackPosition = useRef(0);

  const playbackSmoothness = useRef(0.5);

  const clearScrubStateVariables = () => {
    playbackPosition.current = 0;
    seekPoint.current = 0;
  };

  const clearSmoothPlayback = () => {
    playbackSmoothness.current = NORMAL_PLAYBACK;
  };

  // resets the worklet's playback position counter, effectively resetting the recording buffer
  const resetTapeRecordingBuffer = useCallback(
    (time?: number) => {
      if (isTapeFxEnabled) {
        updateParameterFromCache("reset", 1, time);
      }
    },
    [updateParameterFromCache, isTapeFxEnabled],
  );

  // sets the AudioWorklet parameters for playback
  const tapePlay = useCallback(
    (isPlaying: boolean, time = 0) => {
      if (!isTapeFxEnabled) {
        return;
      }
      updateParameterFromCache(
        "playbackRateSmoothness",
        playbackSmoothness.current,
        time,
      );
      const value = isPlaying ? 1 : 0;

      // when stopping we need to wait 0.25s to actually stop or else the wind-down of tape will "click"
      updateParameterFromCache("play", value, isPlaying ? time : time + 0.25);
      updateParameterFromCache("playbackRate", value, time);
    },
    [updateParameterFromCache, isTapeFxEnabled, playbackSmoothness],
  );

  const handleTapePause = useCallback(() => {
    playbackSmoothness.current = SMOOTH_PLAYBACK;
    if (isTapeFxScrubEnabled) {
      const position = seekPoint.current + playbackPosition.current / 44100.0;
      seekPoint.current = position;
      setTimeout(() => {
        // store playback position so we can keep the circular artwork in phase
        storedPlaybackPosition.current = playbackPosition.current;
      }, 280);

      // seek to the position we've "scrubbed to" - so that on "play", it starts from correct pt.
      if (howl) howl.seek(position);
    }
    tapePlay(false);
  }, [isTapeFxScrubEnabled]);

  return {
    clearScrubStateVariables,
    handleTapePause,
    tapePlay,
    resetTapeRecordingBuffer,
    seekPoint,
    storedPlaybackPosition,
    playbackPosition,
    playbackPositionOffset,
    loadNewTrackScheduled,
    clearSmoothPlayback,
  };
};
