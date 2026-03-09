"use client";

// Components
import * as SliderPrimitive from "@radix-ui/react-slider";
import * as Popover from "@radix-ui/react-popover";
import { Button } from "@/components/ui/Button";
import { VolumeHigh, VolumeLow, VolumeMute } from "../icons/player";

// Hooks
import { usePlayer } from "@/store/MusicPlayerContext";
import { useState } from "react";

// Utils
import { cn } from "@/utils/tailwind";

const getVolumeIcon = (volume: number) => {
  if (volume === 0) return <VolumeMute color="var(--palette-primary)" />;
  if (volume < 0.5) return <VolumeLow color="var(--palette-primary)" />;
  return <VolumeHigh color="var(--palette-primary)" />;
};

// TODO — replace with shadcn popover

export const VolumeControl = () => {
  const { player, updateVolume, toggleMute } = usePlayer();
  const { volume } = player;

  // Manage popover open state manually to support hover
  const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(false);

  return (
    <div
      className="hidden sm:block"
      onMouseEnter={() => setIsPopoverOpen(true)}
      onMouseLeave={() => setIsPopoverOpen(false)}
    >
      <Popover.Root open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <Popover.Trigger asChild>
          <Button
            onClick={toggleMute}
            variant="icon"
            size="iconSmall"
            className="hover:bg-[var(--palette-muted)]"
          >
            {getVolumeIcon(volume)}
          </Button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            side="top"
            align="center"
            className={cn(
              "z-50 overflow-visible mb-1 w-9",
              // Bridge the gap between the slider and the popover (for hover)
              "after:content-['']",
              "after:absolute",
              "after:w-6",
              "after:h-2",
              "after:bottom-[-8px]",
              "after:left-1/2",
              "after:-translate-x-1/2",
            )}
          >
            <div className="flex h-30 items-center justify-center rounded-xl border border-[var(--palette-border)] bg-[var(--palette-card)] px-3 shadow-lg">
              <SliderPrimitive.Root
                orientation="vertical"
                max={1}
                min={0}
                step={0.01}
                value={[volume]}
                onValueChange={(value) => updateVolume(value[0])}
                className="relative flex h-24 w-2 touch-none select-none flex-col"
              >
                <SliderPrimitive.Track className="relative grow cursor-pointer rounded-full bg-[var(--palette-accent)]">
                  <SliderPrimitive.Range className="absolute w-full rounded-xl bg-[var(--palette-primary)]" />
                </SliderPrimitive.Track>
                <SliderPrimitive.Thumb className="block h-5 w-5 -translate-x-[6px] cursor-grab rounded-full border-2 border-[var(--palette-card)] bg-[var(--palette-primary)] ring-offset-[var(--palette-background)] hover:cursor-grab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:cursor-grabbing" />
              </SliderPrimitive.Root>
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
};
