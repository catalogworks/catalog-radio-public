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

interface InitialOnboardProps {
  hasEmail: boolean;
  prevState: OnboardState;
  setPrevState: (state: OnboardState) => void;
  setCurrentState: (state: OnboardState) => void;
}

export const InitialOnboard = ({
  hasEmail,
  prevState,
  setPrevState,
  setCurrentState,
}: InitialOnboardProps) => {
  const { isExiting, targetState, selectFlow } = useOnboardingTransition({
    currentState: "start",
    prevState,
    hasEmail,
    setCurrentState,
    setPrevState,
  });

  return (
    <StaticContainer>
      <div className="flex flex-col items-center justify-center gap-6">
        <Logo
          className={cn(
            prevState !== "label-flow" &&
              !isExiting &&
              "animate-fade-in-slow opacity-0", // fade in when returning from a state that isn't the label flow
            isExiting &&
              targetState !== "label-flow" && // don't apply animation when going to label-flow
              "animate-slide-out-to-left-slow",
          )}
          style={{ animationDelay: !isExiting ? "200ms" : "0ms" }}
        />
        <div className="space-y-1">
          <Text
            className={cn(
              "text-center text-2xl opacity-0",
              isExiting
                ? "animate-slide-out-to-left-slow"
                : "animate-fade-in-slow",
            )}
            style={{ animationDelay: isExiting ? "0ms" : "1000ms" }}
          >
            Upload, share, and release music on your terms.
          </Text>
          <Text
            className={cn(
              "text-center text-2xl opacity-0",
              isExiting
                ? "animate-slide-out-to-left-slow"
                : "animate-fade-in-slow",
            )}
            style={{ animationDelay: isExiting ? "0ms" : "1600ms" }}
          >
            You control how your work is played, presented, and priced.
          </Text>
          <Text
            className={cn(
              "text-center text-2xl opacity-0",
              isExiting
                ? "animate-slide-out-to-left-slow"
                : "animate-fade-in-slow",
            )}
            style={{ animationDelay: isExiting ? "0ms" : "2200ms" }}
          >
            Every dollar and every fan stays with you.
          </Text>
        </div>
      </div>
      <Button
        onClick={() => selectFlow("artist")}
        variant="secondary"
        className={cn(
          "opacity-0 xs:w-90",
          isExiting ? "animate-slide-out-to-left-slow" : "animate-fade-in-slow",
        )}
        style={{
          animationDelay: isExiting ? "0ms" : "2800ms",
          animationDuration: isExiting ? "300ms" : "750ms",
        }}
      >
        Continue
      </Button>
      <Button
        onClick={() => selectFlow("label")}
        variant="textUnderlineSecondary"
        className={cn(
          "opacity-0",
          isExiting ? "animate-slide-out-to-left-slow" : "animate-fade-in-slow",
        )}
        style={{ animationDelay: isExiting ? "0ms" : "3200ms" }}
      >
        Looking to release as a label?
      </Button>
    </StaticContainer>
  );
};
