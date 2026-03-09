import { usePlayer } from "@/store/MusicPlayerContext";
import { DownloadButton } from "@/components/Buttons/DownloadButton";

export const BuyTrackButton = () => {
  const {
    player: { track },
  } = usePlayer();

  return <DownloadButton record={{ track }} />;
};
