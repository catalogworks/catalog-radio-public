// Components
import { Button } from "@/components/ui/Button";

// Hooks
import { usePlayer } from "@/store/MusicPlayerContext";
import { usePageName } from "@/hooks/usePageName";
import { useUser } from "@/store/UserContext";
import { useEffect, useState } from "react";

// Utils
import { flattenPlayableTrack } from "@/utils/selectors/track";
import { getTrackPrice } from "@/utils/selectors/price";
import { trackClientEvent } from "@/utils/events/client";
import { isDevPurchaseDisabled } from "@/utils/misc";
import { formatUsd } from "@/utils/strings";

// Constants
import { PLAY_LIMIT_SUPPORT_BUTTON_CLICKED } from "@/constants/mixpanel";

// Types
import type { PlayableTrack } from "@/types/selectors";
type SupportButtonProps = {
  track: PlayableTrack;
  setIsPlayLimitDialogOpen: (isOpen: boolean) => void;
};

export const SupportButton = ({
  track,
  setIsPlayLimitDialogOpen,
}: SupportButtonProps) => {
  const { creator, collaborators, price, cosignsEnabled } =
    flattenPlayableTrack(track);
  const [computedPrice, setComputedPrice] = useState(formatUsd(price));

  const {
    setCheckoutData,
    setIsCheckoutDialogOpen,
    playLimitloginAndCheckout,
    setPlayLimitSupportButtonClickedRef,
  } = usePlayer();
  const { user } = useUser();
  const page = usePageName();

  const disabled = isDevPurchaseDisabled(track.chain_id);

  // fetch the cosign price for legacy tracks
  useEffect(() => {
    const fetchCosignPrice = async () => {
      const { formattedPrice } = await getTrackPrice(track);
      setComputedPrice(formattedPrice);
    };
    if (cosignsEnabled) fetchCosignPrice();
  }, [cosignsEnabled, track]);

  const handleClick = () => {
    setPlayLimitSupportButtonClickedRef(true);
    trackClientEvent(PLAY_LIMIT_SUPPORT_BUTTON_CLICKED, {
      track,
      creator,
      collaborators,
      page,
    });

    if (!user) {
      playLimitloginAndCheckout();
    } else {
      setPlayLimitSupportButtonClickedRef(false);
      setCheckoutData({ track });
      setIsCheckoutDialogOpen(true);
    }
    setIsPlayLimitDialogOpen(false);
  };

  return (
    <Button onClick={handleClick} disabled={disabled}>
      Support for {computedPrice}
    </Button>
  );
};
