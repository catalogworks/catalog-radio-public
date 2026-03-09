// Hooks
import { useContext, useRef, useEffect } from "react";

// Types
import type { MutableRefObject } from "react";

// Contexts
import { MusicPlayerContext } from "@/store/MusicPlayerContext";

// Hook for intefacing with the AudioWorklet's messages, giving us
// realtime data on the worklet's state (such as playback position)
export const useTapeFXMessages = (
  imageRef: MutableRefObject<HTMLImageElement | null>,
  isDragging: boolean,
) => {
  const {
    setPlayer,
    handleEndingTrack,
    workletNode,
    howl,
    playbackPosition,
    seekPoint,
    playbackPositionOffset,
    loadNewTrackScheduled,
    player,
    isTapeFxScrubEnabled,
  } = useContext(MusicPlayerContext);

  // tracks elapsed time since start of this buffer reset
  const timeElapsed = useRef(0);
  const trackDuration = useRef(player.duration);
  const trackLoading = useRef(player.loading);

  // listen for changes in player loading / duration
  useEffect(() => {
    if (!player?.loading) {
      trackDuration.current = Math.max(1, player.duration);
    }
    trackLoading.current = player.loading;
  }, [player?.duration, player?.loading]);

  // handles updating the waveform position and clock time
  useEffect(() => {
    const updateElapsedTime = () => {
      if (!howl || !player.playing || player.loading) return;

      setPlayer((prev) => ({
        ...prev,
        timeElapsed: isTapeFxScrubEnabled ? timeElapsed.current : howl.seek(),
      }));
    };

    const interval = setInterval(updateElapsedTime, isDragging ? 100 : 500);
    return () => clearInterval(interval);
  }, [
    howl,
    player.playing,
    player.loading,
    isDragging,
    isTapeFxScrubEnabled,
    setPlayer,
  ]);

  // Listens to messages from the AudioWorklet to update the UI / handle track ending
  useEffect(() => {
    if (!isTapeFxScrubEnabled) return;
    const currentWorkletNode = workletNode.current;
    const imageElement = imageRef.current;

    if (currentWorkletNode && imageElement) {
      const sampleRate = 44100;
      const rotationDurationSamples = sampleRate * 19;
      const rotationFactor = 360 / rotationDurationSamples;

      const rotateImage = (position: number) => {
        // Using modulo rotationDurationSamples to keep the value in a 0-360° range:
        const currentRotation =
          (position % rotationDurationSamples) * rotationFactor;

        // Calculate the current rotation in degrees.
        imageElement.style.transform = `rotate(${currentRotation}deg)`;
      };

      const calculateTimeElapsed = (position: number) => {
        return Math.max(0, seekPoint.current + position / 44100.0);
      };

      const handleMessage = (event: MessageEvent) => {
        if (trackLoading.current || loadNewTrackScheduled.current) return;
        const { type, body } = event.data;
        if (type === "position") {
          playbackPosition.current = body as number;

          // this keeps the phase of rotation in sync between play / pause
          const positionForRotation =
            playbackPosition.current + playbackPositionOffset.current;

          rotateImage(positionForRotation);

          timeElapsed.current = calculateTimeElapsed(playbackPosition.current);

          if (timeElapsed.current >= trackDuration.current) {
            // we've reached the end of a track
            handleEndingTrack();
          }
        }
      };

      currentWorkletNode.port.onmessage = handleMessage;

      return () => {
        currentWorkletNode.port.onmessage = null;
      };
    }
  }, [workletNode.current, howl, isTapeFxScrubEnabled, handleEndingTrack]);
};
