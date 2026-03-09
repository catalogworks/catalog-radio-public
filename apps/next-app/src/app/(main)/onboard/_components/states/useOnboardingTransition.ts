// Hooks
import { useCallback, useState } from "react";
import { useExitAnimation } from "@/hooks/useExitAnimation";

// Utils
import {
  getNextState,
  getPrevState,
  canGoBack,
  canGoForward,
  initiateFlow,
} from "./states";

// Types
import type { OnboardState } from "../OnboardContainer";

interface UseOnboardingTransitionProps {
  currentState: OnboardState;
  prevState: OnboardState;
  hasEmail: boolean;
  isLabel?: boolean;
  setCurrentState: (state: OnboardState) => void;
  setPrevState: (state: OnboardState) => void;
}

// Helper hook for transitioning between different onboarding steps
export const useOnboardingTransition = ({
  currentState,
  prevState,
  hasEmail,
  isLabel,
  setCurrentState,
  setPrevState,
}: UseOnboardingTransitionProps) => {
  const { isExiting, createExitHandler } = useExitAnimation();
  const [targetState, setTargetState] = useState<OnboardState | null>(null);

  // Navigate to next state
  const goNext = useCallback(() => {
    const context = { hasEmail, isLabel, prevState };
    const nextState = getNextState(currentState, context);

    if (nextState) {
      setPrevState(currentState);
      setCurrentState(nextState);
    }
  }, [
    currentState,
    hasEmail,
    isLabel,
    prevState,
    setPrevState,
    setCurrentState,
  ]);

  // Navigate to previous state
  const goBack = useCallback(() => {
    const context = { hasEmail, isLabel, prevState };
    const previousState = getPrevState(currentState, context);

    if (previousState) {
      setPrevState(currentState);
      setCurrentState(previousState);
    }
  }, [
    currentState,
    hasEmail,
    isLabel,
    prevState,
    setPrevState,
    setCurrentState,
  ]);

  // Create handlers with exit animations
  const handleNext = createExitHandler(goNext);
  const handleBack = createExitHandler(goBack);

  // Special handler for flow selection (artist vs label)
  const selectFlow = useCallback(
    (flowType: "artist" | "label") => {
      const context = { hasEmail, isLabel, prevState };
      const nextState = initiateFlow(flowType, context);

      setTargetState(nextState); // track the target state for animation purposes

      const handler = createExitHandler(() => {
        setPrevState(currentState);
        setCurrentState(nextState);
        setTargetState(null); // clear target state after transition
      });
      return handler();
    },
    [
      hasEmail,
      isLabel,
      currentState,
      prevState,
      setPrevState,
      setCurrentState,
      createExitHandler,
    ],
  );

  // Create a custom transition handler (for special cases)
  const transitionTo = useCallback(
    (targetState: OnboardState) => {
      setTargetState(targetState);
      const handler = createExitHandler(() => {
        setPrevState(currentState);
        setCurrentState(targetState);
        setTargetState(null); // Clear target state after transition
      });
      return handler();
    },
    [currentState, setPrevState, setCurrentState, createExitHandler],
  );

  return {
    // Navigation handlers
    handleNext,
    handleBack,
    selectFlow,
    transitionTo,

    // State information
    canGoBack: canGoBack(currentState),
    canGoForward: canGoForward(currentState),
    isExiting,
    targetState,
  };
};
