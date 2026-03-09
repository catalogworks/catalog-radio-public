// Types
import type { OnboardState } from "../OnboardContainer";

// Type definitions for transition configurations
type TransitionCondition = {
  condition: (context: OnboardingContext) => boolean;
  nextState: OnboardState;
};

type StateTransition = {
  next: OnboardState | TransitionCondition[];
  prev?: OnboardState | ((context: OnboardingContext) => OnboardState);
};

export type OnboardingContext = {
  hasEmail: boolean;
  isLabel?: boolean;
  prevState?: OnboardState;
};

// Centralized state transition mapping
const stateTransitions: Record<OnboardState, StateTransition> = {
  start: {
    next: [
      { condition: (ctx) => !!ctx.isLabel, nextState: "label-flow" },
      {
        condition: (ctx: OnboardingContext) => ctx.hasEmail,
        nextState: "referral-rewards",
      },
      {
        condition: (ctx: OnboardingContext) => !ctx.hasEmail,
        nextState: "add-email",
      },
      { condition: () => true, nextState: "start" },
    ],
    // No previous state - this is the initial state
  },

  "label-flow": {
    next: "label-form",
    prev: "start",
  },

  "label-form": {
    next: "label-submitted",
    prev: "label-flow",
  },

  "label-submitted": {
    // Terminal state - no next transition
    next: [] as TransitionCondition[],
    // No back button in this state
  },

  "label-access-granted": {
    next: [
      {
        condition: (ctx) => ctx.hasEmail,
        nextState: "referral-rewards",
      },
      { condition: (ctx) => !ctx.hasEmail, nextState: "add-email" },
    ],
    // No back button shown in this state
  },

  "add-email": {
    next: "referral-rewards",
    prev: (ctx) => ctx.prevState || "start",
  },

  "referral-rewards": {
    next: "terms",
    prev: (ctx) => {
      // If user came from label flow
      if (ctx.isLabel) {
        return ctx.hasEmail ? "label-access-granted" : "add-email";
      }
      // If user came from artist flow
      return ctx.hasEmail ? "start" : "add-email";
    },
  },

  terms: {
    // Terms leads to redirect to /upload, not another onboarding state
    next: [] as TransitionCondition[],
    prev: () => "referral-rewards",
  },
};

// Helper function to get next state based on current state and context
export const getNextState = (
  currentState: OnboardState,
  context: OnboardingContext,
): OnboardState | null => {
  const transition = stateTransitions[currentState];
  if (!transition) return null;

  const { next } = transition;

  // If next is a single state, return it
  if (typeof next === "string") return next;

  // If next is an array of conditions, evaluate them
  if (Array.isArray(next)) {
    for (const { condition, nextState } of next) {
      if (condition(context)) {
        return nextState;
      }
    }
  }

  return null;
};

// Helper function to get previous state based on current state and context
export const getPrevState = (
  currentState: OnboardState,
  context: OnboardingContext,
): OnboardState | null => {
  const transition = stateTransitions[currentState];
  if (!transition || !transition.prev) return null;

  const { prev } = transition;

  // If prev is a function, call it with context
  if (typeof prev === "function") return prev(context);

  // If prev is a single state, return it
  return prev;
};

// Helper to determine if a state can go back
export const canGoBack = (currentState: OnboardState): boolean => {
  const transition = stateTransitions[currentState];
  return !!transition?.prev;
};

// Helper to determine if a state can go forward
export const canGoForward = (currentState: OnboardState): boolean => {
  const transition = stateTransitions[currentState];
  if (!transition || !transition.next) return false;

  if (typeof transition.next === "string") return true;
  if (Array.isArray(transition.next) && transition.next.length > 0) return true;

  return false;
};

// Special handler for label flow initiation
export const initiateFlow = (
  flowType: "artist" | "label",
  context: OnboardingContext,
): OnboardState => {
  if (flowType === "label") return "label-flow";

  // For artist flow, evaluate the start state transitions to get the actual next state
  return getNextState("start", context) ?? "start";
};
