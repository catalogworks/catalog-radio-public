// Components
import { Spinner } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";
import { Back, Pause, Play, Forward } from "@/components/icons/player";

// Hooks
import { usePlayer } from "@/store/MusicPlayerContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";

interface SkipButtonProps {
  disabled: boolean;
  loading?: boolean;
  icon: React.ReactNode;
  onClick: () => void;
}

const PlaybackButton = ({
  disabled,
  loading = false, // only used for play/pause button
  icon,
  onClick,
}: SkipButtonProps) => (
  <Button
    onClick={onClick}
    disabled={disabled}
    variant="icon"
    size="iconSmall"
    className="max-h-6 min-h-6 min-w-6 max-w-6 hover:bg-[var(--palette-muted)] sm:max-h-9 sm:min-h-9 sm:min-w-9 sm:max-w-9"
  >
    {loading ? <Spinner /> : icon}
  </Button>
);

export const PlaybackButtons = () => {
  const { player, togglePlaying, nextButtonClick, prevButtonClick } =
    usePlayer();
  const { loading, playing } = player;

  const isDesktop = useMediaQuery();

  return (
    <div className="flex items-center gap-1">
      <PlaybackButton
        onClick={prevButtonClick}
        disabled={false}
        icon={
          <Back
            size={isDesktop ? 20 : 16}
            title="Skip backward"
            color="var(--palette-primary)"
          />
        }
      />
      <PlaybackButton
        onClick={togglePlaying}
        disabled={loading}
        loading={loading}
        icon={
          playing ? (
            <Pause size={isDesktop ? 24 : 18} color="var(--palette-primary)" />
          ) : (
            <Play size={isDesktop ? 24 : 18} color="var(--palette-primary)" />
          )
        }
      />
      <PlaybackButton
        onClick={nextButtonClick}
        disabled={false}
        icon={
          <Forward size={isDesktop ? 20 : 16} color="var(--palette-primary)" />
        }
      />
    </div>
  );
};
