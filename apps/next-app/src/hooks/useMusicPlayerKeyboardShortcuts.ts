// Hooks
import { usePlayer } from "@/store/MusicPlayerContext";
import { useEffect, useRef, useCallback } from "react";

type KeyboardShortcut = {
  key: string;
  action: () => void;
  description: string;
  preventDefault?: boolean;
  modifier?: "Shift" | "Ctrl" | "Alt" | "Meta";
};

export const useMusicPlayerKeyboardShortcuts = () => {
  const {
    player,
    togglePlaying,
    toggleMute,
    updateTimeElapsed,
    nextButtonClick,
    prevButtonClick,
  } = usePlayer();

  // ---------------------------------------------------------------------------
  // Refs that mirror frequently-updated player state without causing re-renders
  // ---------------------------------------------------------------------------
  const timeRef = useRef(player.timeElapsed);
  const durationRef = useRef(player.duration);
  const trackRef = useRef(player.track);

  // Keep refs in sync with the latest player values on every render
  useEffect(() => {
    timeRef.current = player.timeElapsed;
    durationRef.current = player.duration;
    trackRef.current = player.track;
  }, [player.timeElapsed, player.duration, player.track]);

  // handle media keys via browser api
  useEffect(() => {
    if (typeof window === "undefined" || !("mediaSession" in navigator)) return;

    navigator.mediaSession.setActionHandler("play", togglePlaying);
    navigator.mediaSession.setActionHandler("pause", togglePlaying);
    navigator.mediaSession.setActionHandler("previoustrack", prevButtonClick);
    navigator.mediaSession.setActionHandler("nexttrack", nextButtonClick);

    return () => {
      navigator.mediaSession.setActionHandler("play", null);
      navigator.mediaSession.setActionHandler("pause", null);
      navigator.mediaSession.setActionHandler("previoustrack", null);
      navigator.mediaSession.setActionHandler("nexttrack", null);
    };
  }, [togglePlaying, prevButtonClick, nextButtonClick]);

  // ----------------------------------------------
  //  Stable keydown handler (uses refs internally)
  // ----------------------------------------------

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Don't trigger if user is typing in an input, textarea, or content-editable element
      const target = event.target as HTMLElement;
      const isTypingInInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.contentEditable === "true" ||
        target.closest("[contenteditable]") !== null;

      if (isTypingInInput || !trackRef.current) return;

      const timeElapsed = timeRef.current;
      const duration = durationRef.current;

      const shortcuts: KeyboardShortcut[] = [
        {
          key: "Space",
          action: togglePlaying,
          description: "Toggle play/pause",
          preventDefault: true,
        },
        {
          key: "KeyM",
          action: toggleMute,
          description: "Toggle mute",
        },
        {
          key: "ArrowLeft",
          action: () => {
            const newTime = Math.max(timeElapsed - 10, 0);
            updateTimeElapsed(newTime);
          },
          description: "Skip backward 10 seconds",
        },
        {
          key: "ArrowRight",
          action: () => {
            const upperBound = duration ?? Number.POSITIVE_INFINITY;
            const newTime = Math.min(timeElapsed + 10, upperBound);
            updateTimeElapsed(newTime);
          },
          description: "Skip forward 10 seconds",
        },
        {
          key: "ArrowLeft",
          action: () => {
            if (timeElapsed > 5) {
              updateTimeElapsed(0); // if more than 5 seconds have passed, restart the song
            } else {
              prevButtonClick(); // otherwise go to previous track
            }
          },
          description: "Restart song (>5s) or previous track",
          preventDefault: true,
          modifier: "Shift",
        },
        {
          key: "ArrowRight",
          action: nextButtonClick,
          description: "Next track",
          preventDefault: true,
          modifier: "Shift",
        },
      ];

      const shortcut = shortcuts.find(({ key, modifier }) => {
        const keyMatches = key === event.code;

        if (modifier) {
          const modifierPressed =
            (modifier === "Shift" && event.shiftKey) ||
            (modifier === "Ctrl" && event.ctrlKey) ||
            (modifier === "Alt" && event.altKey) ||
            (modifier === "Meta" && event.metaKey);
          return keyMatches && modifierPressed;
        }

        const noModifiersPressed =
          !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey;
        return keyMatches && noModifiersPressed;
      });

      if (shortcut) {
        if (shortcut.preventDefault) {
          event.preventDefault();
        }
        shortcut.action();
      }
    },
    [
      togglePlaying,
      toggleMute,
      updateTimeElapsed,
      nextButtonClick,
      prevButtonClick,
    ],
  );

  // Attach the keydown listener once and clean up on unmount
  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
};
