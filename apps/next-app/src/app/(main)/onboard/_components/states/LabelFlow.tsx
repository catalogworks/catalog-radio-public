// Components
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { StaticContainer } from "../StaticContainer";
import { BackButton } from "../BackButton";
import { Logo } from "../Logo";

// Hooks
import { useOnboardingTransition } from "./useOnboardingTransition";
import { useRef } from "react";

// Utils
import { cn } from "@/utils/tailwind";

// Types
import type { OnboardState } from "../OnboardContainer";

interface LabelFlowProps {
  prevState: OnboardState;
  setPrevState: (state: OnboardState) => void;
  setCurrentState: (state: OnboardState) => void;
}

export const LabelFlow = ({
  prevState,
  setPrevState,
  setCurrentState,
}: LabelFlowProps) => {
  const { handleNext, handleBack, isExiting } = useOnboardingTransition({
    currentState: "label-flow",
    prevState,
    hasEmail: false, // Not relevant for this state
    setCurrentState,
    setPrevState,
  });
  
  const direction = useRef<"forwards" | "backwards">("forwards");

  const handleBackClick = () => {
    direction.current = "backwards";
    handleBack();
  };

  const handleContinueClick = () => {
    direction.current = "forwards";
    handleNext();
  };

  return (
    <>
      <BackButton
        onClick={handleBackClick}
        className={cn(
          isExiting && direction.current === "backwards"
            ? "animate-slide-out-to-left-slow"
            : prevState === "start" && "animate-slide-in-from-right-slow",
        )}
      />
      <StaticContainer>
        <div className="flex flex-col items-center justify-center gap-6">
          <Logo
            className={cn(
              isExiting && direction.current === "forwards"
                ? "animate-slide-out-to-left-slow"
                : prevState === "label-form" &&
                    "animate-slide-in-from-right-slow",
            )}
          />
          <Text
            className={cn(
              "text-center text-2xl leading-9",
              isExiting
                ? "animate-slide-out-to-left-slow"
                : "animate-slide-in-from-right-slow",
            )}
          >
            Easily upload and manage music on behalf of any artist.
            <br />
            Label accounts are currently (free) in early access.
          </Text>
        </div>
        <div
          className={cn(
            isExiting
              ? "animate-slide-out-to-left-slow"
              : "animate-slide-in-from-right-slow",
          )}
          style={{ animationDuration: isExiting ? "300ms" : "750ms" }}
        >
          <Button
            onClick={handleContinueClick}
            variant="brand"
            className="xs:w-90"
          >
            Get access
          </Button>
        </div>
        <Text
          variant="textSmall"
          className={cn(
            "text-center text-foreground-dim",
            isExiting
              ? "animate-slide-out-to-left-slow"
              : "animate-slide-in-from-right-slow",
          )}
        >
          P.S. Don&apos;t use an artist account in the meantime.
          <br />
          We can&apos;t merge your accounts later and you&apos;d need to start
          from scratch.
        </Text>
      </StaticContainer>
    </>
  );
};
