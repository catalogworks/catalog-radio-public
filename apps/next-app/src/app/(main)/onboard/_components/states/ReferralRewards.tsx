// Components
import { BackButton } from "../BackButton";
import { ReferralRewardsIntroContent } from "@/components/ReferralRewards/ReferralRewardsIntroContent";

// Hooks
import { useOnboardingTransition } from "./useOnboardingTransition";
import { useRef, useEffect, useCallback } from "react";
import { useUser } from "@/store/UserContext";

// Utils
import { cn } from "@/utils/tailwind";
import { toast } from "sonner";


// Types
import type { OnboardState } from "../OnboardContainer";

// Actions
import { updateCRReferralRewards } from "@/actions/updateCRReferralRewards";

interface ReferralRewardsProps {
  prevState: OnboardState;
  setPrevState: (state: OnboardState) => void;
  setCurrentState: (state: OnboardState) => void;
}

export const ReferralRewards = ({
  prevState,
  setPrevState,
  setCurrentState,
}: ReferralRewardsProps) => {
  const { jwt, session } = useUser();

  const { isExiting, handleNext, handleBack } = useOnboardingTransition({
    currentState: "referral-rewards",
    prevState,
    hasEmail: true, // User must have email to reach this state
    isLabel: session?.isLabel,
    setCurrentState,
    setPrevState,
  });


  const direction = useRef<"forwards" | "backwards">("forwards");

  const handleBackClick = () => {
    direction.current = "backwards";
    handleBack();
  };

  const handleSave = useCallback(
    (enabled: boolean) => {
      direction.current = "forwards";
      if (session?.address) {
        updateCRReferralRewards(session.address, enabled, jwt, {
          setIsOnboardedToReferralRewards: true,
        }).then((res) => {
          if (!res.success) {
            toast.error("There was a problem saving your settings.");
          }
        });
      }
      handleNext();
    },
    [jwt, session, handleNext],
  );


  return (
    <>
      <BackButton
        onClick={handleBackClick}
        className={cn(
          isExiting &&
            direction.current === "backwards" &&
            "animate-slide-out-to-left-slow", // always fade out when going back since no prev states have a back button
          prevState !== "terms" && "animate-slide-in-from-right-slow",
        )}
      />
      <div className="flex flex-col items-center justify-center px-6">
        <ReferralRewardsIntroContent
          onSave={handleSave}
          isExiting={isExiting}
        />
      </div>
    </>
  );
};
