// Components
import { Text } from "@/components/ui/Typography";

// Utils
import { formatSoundBarTime } from "@/utils/strings";

interface TimeElapsedProps {
  duration: number;
  isScrubbing: boolean;
  scrubTimePreview: number | null;
  currentTimeElapsed: number;
}

export const TimeElapsed = ({
  duration,
  isScrubbing,
  scrubTimePreview,
  currentTimeElapsed,
}: TimeElapsedProps) => {
  const timeElapsed =
    isScrubbing && !!scrubTimePreview
      ? formatSoundBarTime(scrubTimePreview)
      : formatSoundBarTime(currentTimeElapsed);

  return (
    <div className="hidden select-none items-center font-sans tabular-nums sm:flex">
      <Text variant="textTiny">{timeElapsed}&nbsp;&nbsp;</Text>
      <Text
        variant="textTiny"
        className="text-[var(--palette-muted-foreground)]"
      >
        /&nbsp;&nbsp;{formatSoundBarTime(duration)}
      </Text>
    </div>
  );
};
