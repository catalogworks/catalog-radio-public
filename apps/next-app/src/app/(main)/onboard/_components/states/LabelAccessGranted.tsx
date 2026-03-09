// Components
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { StaticContainer } from "../StaticContainer";
import { Logo } from "../Logo";

// Hooks
import { useOnboardingTransition } from "./useOnboardingTransition";

// Utils
import { cn } from "@/utils/tailwind";

// Types
import type { OnboardState } from "../OnboardContainer";

interface LabelAccessGrantedProps {
  hasEmail: boolean;
  setCurrentState: (state: OnboardState) => void;
  setPrevState: (state: OnboardState) => void;
}

export const LabelAccessGranted = ({
  hasEmail,
  setCurrentState,
  setPrevState,
}: LabelAccessGrantedProps) => {
  const { handleNext, isExiting } = useOnboardingTransition({
    currentState: "label-access-granted",
    prevState: "label-access-granted", // This state doesn't have a back button
    hasEmail,
    isLabel: true,
    setCurrentState,
    setPrevState,
  });

  const handleContinueClick = handleNext;

  return (
    <StaticContainer>
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-6",
          isExiting && "animate-slide-out-to-left-slow",
        )}
      >
        <Logo
          className="animate-fade-in-slow opacity-0"
          style={{ animationDelay: isExiting ? "" : "300ms" }}
        />
        <div className="space-y-1">
          <Text
            className="animate-fade-in-slow text-center text-2xl opacity-0"
            style={{ animationDelay: "1000ms" }}
          >
            Easily upload and manage music on behalf of any artist.
          </Text>
          <Text
            className="animate-fade-in-slow text-center text-2xl opacity-0"
            style={{ animationDelay: "1600ms" }}
          >
            Use built-in splits to distribute earnings automatically.
          </Text>
          <Text
            className="animate-fade-in-slow text-center text-2xl opacity-0"
            style={{ animationDelay: "2200ms" }}
          >
            Every dollar and every fan stays with you.
          </Text>
        </div>
      </div>
      <Button
        onClick={handleContinueClick}
        variant="brand"
        className={cn(
          "opacity-0 xs:w-90",
          isExiting ? "animate-slide-out-to-left-slow" : "animate-fade-in-slow",
        )}
        style={{
          animationDelay: isExiting ? "0ms" : "2800ms",
          animationDuration: isExiting ? "300ms" : "750ms",
        }}
      >
        Start releasing
      </Button>
    </StaticContainer>
  );
};
