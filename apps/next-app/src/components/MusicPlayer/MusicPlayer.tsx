"use client";

// Components
import { Separator } from "@/components/ui/Separator";
import { PlayLimitCredenza } from "../dialogs/PlayLimit/PlayLimitCredenza";
import { CheckoutCredenza } from "../dialogs/Checkout/CheckoutCredenza";
import { WaveformScrubBar } from "./WaveformScrubBar";
import { PlaybackButtons } from "./PlaybackButtons";
import { VolumeControl } from "./VolumeControl";
import { TimeElapsed } from "./TimeElapsed";
import { TrackInfo } from "./TrackInfo";
import { BuyTrackButton } from "./BuyButton";

// Hooks
import { useMusicPlayerKeyboardShortcuts } from "@/hooks/useMusicPlayerKeyboardShortcuts";
import { usePlayer } from "@/store/MusicPlayerContext";
import { usePageName } from "@/hooks/usePageName";
import { useEffect, useState } from "react";

// Utils
import { cn } from "@/utils/tailwind";

// Context
import { CheckoutProvider } from "@/store/CheckoutContext";

// Constants
import {
  ABOUT_PAGE,
  HOME_PAGE,
  SETTINGS_PAGE,
  FEED_PAGE,
} from "@/constants/mixpanel";

export const MusicPlayer = () => {
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubTimePreview, setScrubTimePreview] = useState<number | null>(null);
  const [currentTimeElapsed, setCurrentTimeElapsed] = useState<number>(0);

  const {
    howl,
    player,
    checkoutData,
    playLimitTrack,
    isCheckoutDialogOpen,
    isPlayLimitDialogOpen,
    setIsCheckoutDialogOpen,
    setIsPlayLimitDialogOpen,
  } = usePlayer();

  useMusicPlayerKeyboardShortcuts();
  const { duration, track } = player;

  useEffect(() => {
    setCurrentTimeElapsed(player.timeElapsed);
  }, [player.timeElapsed]);

  const pageName = usePageName();
  const addBottomSpace = [
    ABOUT_PAGE,
    HOME_PAGE,
    SETTINGS_PAGE,
    FEED_PAGE,
  ].includes(pageName || "");

  const playLimitProps = {
    track: playLimitTrack,
    isOpen: isPlayLimitDialogOpen,
    onOpenChange: setIsPlayLimitDialogOpen,
  };
  const checkoutProps = {
    isOpen: isCheckoutDialogOpen,
    onOpenChange: setIsCheckoutDialogOpen,
  };

  useEffect(() => {
    if (howl) howl.on("end", () => setCurrentTimeElapsed(0));
  }, [howl]);

  return (
    <>
      <CheckoutProvider>
        {playLimitTrack && <PlayLimitCredenza {...playLimitProps} />}
        {checkoutData && <CheckoutCredenza {...checkoutProps} />}
      </CheckoutProvider>
      {player.track && (
        <>
          {/* Account for footer */}
          {addBottomSpace && <div className="h-[88px] sm:h-[92px]" />}
          <div
            className={cn(
              "animate-slideInFromBottom fixed left-0 right-0 bottom-4 sm:bottom-5 z-50 mx-auto flex h-16 w-full max-w-[calc(100%-1rem)] items-center justify-between gap-3 rounded-xl border border-[var(--palette-border)] bg-[var(--palette-secondary)] px-3 shadow-[0px_4px_14px_0px_rgba(0,0,0,0.13)] sm:gap-5 md:w-[1280px] 2xl:max-w-[1350px]",
              // Account for about page border
              pageName === ABOUT_PAGE
                ? "max-w-[calc(100%-2rem)]"
                : "max-w-[calc(100%-1rem)]",
            )}
          >
            <div className="flex w-full items-center gap-3">
              <TrackInfo track={track} />
              <WaveformScrubBar
                isScrubbing={isScrubbing}
                scrubTimePreview={scrubTimePreview}
                setIsScrubbing={setIsScrubbing}
                setScrubTimePreview={setScrubTimePreview}
                setCurrentTimeElapsed={setCurrentTimeElapsed}
              />
              <TimeElapsed
                duration={duration}
                isScrubbing={isScrubbing}
                scrubTimePreview={scrubTimePreview}
                currentTimeElapsed={
                  howl?.state() === "unloaded" ? 0 : currentTimeElapsed
                }
              />
            </div>
            <Separator orientation="vertical" />
            <BuyTrackButton />
            <div className="flex items-center gap-2">
              <PlaybackButtons />
              <VolumeControl />
            </div>
          </div>
        </>
      )}
    </>
  );
};
