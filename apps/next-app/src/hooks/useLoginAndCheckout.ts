// Hooks
import { usePlayer } from "@/store/MusicPlayerContext";
import { useLogin } from "@privy-io/react-auth";
import { useUser } from "@/store/UserContext";
import { useCallback, useRef } from "react";
import { useReferral } from "@/store/ReferralContext";

// Utils
import { getUserByReferralCode } from "@/utils/referralRewards";
import { flattenPlayableRecord } from "@/utils/selectors/record";

// Constants
import { EXITED_AUTH_FLOW } from "@/constants/errors";
import { zeroAddress } from "viem";

// Types
import type {
  BuyableRecord,
  PlayableRecord,
  PlayableTrack,
} from "@/types/selectors";
import type { Address } from "viem";

export const useLoginAndCheckout = (
  record: BuyableRecord,
  referrerId?: Address,
) => {
  const { setCheckoutData, setIsCheckoutDialogOpen } = usePlayer();
  const { user, setUserIsLoading } = useUser();
  const { currentReferral } = useReferral();

  const clickedRef = useRef(false);

  const buyRecord = () => {
    clickedRef.current = true;
    user ? checkout() : loginAndCheckout();
  };

  const checkout = useCallback(async () => {
    try {
      const { creator, displayedCollaborators } = flattenPlayableRecord(record);

      if (referrerId) {
        // always use the explicitly passed referrerId, if available
        // set the referrerId to zeroAddress if the creator is the same as the referrerId
        // @note : this needs to handle the actual payout recipient for a given album configuration
        const finalRefId = creator.id === referrerId ? zeroAddress : referrerId;
        setCheckoutData({
          ...record,
          referrerId: finalRefId,
        });
        return;
      }

      // check if the storred referral creator matches any of the creators involved in this record
      const creatorIds = [
        creator.id,
        ...(displayedCollaborators?.map((x) => x.collaborator_id) ?? []),
      ];

      const trackReferralCode = (record.track as PlayableTrack)?.referral_code;
      if (trackReferralCode) {
        // track contains a referral code.
        // this supercedes external referral
        // TODO - should store referrerId directly in track data instead of referral codes
        const res = await getUserByReferralCode(trackReferralCode);
        if (!res.success || !res.userId) {
          // TODO - handle error case here
          return;
        }
        setCheckoutData({
          ...record,
          referrerId: res.userId,
        });
      } else if (
        currentReferral &&
        creatorIds.includes(currentReferral.creatorId)
      ) {
        // pass the stored referral (i.e. an external referral)
        setCheckoutData({
          ...record,
          referrerId: currentReferral.referralId,
        });
      } else {
        // no referral
        setCheckoutData(record as PlayableRecord & BuyableRecord);
      }
    } finally {
      setIsCheckoutDialogOpen(true);
      clickedRef.current = false;
    }
  }, [
    record,
    currentReferral,
    referrerId,
    setCheckoutData,
    setIsCheckoutDialogOpen,
  ]);

  const { login: loginAndCheckout } = useLogin({
    onComplete: () => {
      if (clickedRef.current) checkout();
    },
    onError: (error) => {
      if (error !== EXITED_AUTH_FLOW) console.error(error);
      setUserIsLoading(false);
    },
  });

  return { buyRecord };
};
