"use client";

// Components
import { LabelAccessGranted } from "./states/LabelAccessGranted";
import { InitialOnboard } from "./states/InitialOnboard";
import { LabelSubmitted } from "./states/LabelSubmitted";
import { ReferralRewards } from "./states/ReferralRewards";
import { LabelFlow } from "./states/LabelFlow";
import { LabelForm } from "./states/LabelForm";
import { AddEmail } from "./states/AddEmail";
import { Terms } from "./states/Terms";

// Hooks
import { useState } from "react";

// Types
export type OnboardState =
  | "add-email"
  | "start"
  | "referral-rewards"
  | "terms"
  | "label-flow"
  | "label-form"
  | "label-access-granted"
  | "label-submitted";

type OnboardContainerProps = {
  initialState: OnboardState;
  initialHasEmail: boolean;
};

const OnboardContainer = ({
  initialState,
  initialHasEmail,
}: OnboardContainerProps) => {
  const [prevState, setPrevState] = useState<OnboardState>(initialState);
  const [currentState, setCurrentState] = useState<OnboardState>(initialState);
  const [hasEmail, setHasEmail] = useState<boolean>(initialHasEmail);

  switch (currentState) {
    case "start":
      return (
        <InitialOnboard
          hasEmail={hasEmail}
          prevState={prevState}
          setPrevState={setPrevState}
          setCurrentState={setCurrentState}
        />
      );
    case "label-flow":
      return (
        <LabelFlow
          prevState={prevState}
          setPrevState={setPrevState}
          setCurrentState={setCurrentState}
        />
      );
    case "label-form":
      return (
        <LabelForm
          setPrevState={setPrevState}
          setCurrentState={setCurrentState}
        />
      );
    case "label-submitted":
      return <LabelSubmitted />;
    case "label-access-granted":
      return (
        <LabelAccessGranted
          hasEmail={hasEmail}
          setPrevState={setPrevState}
          setCurrentState={setCurrentState}
        />
      );
    case "add-email":
      return (
        <AddEmail
          prevState={prevState}
          setCurrentState={setCurrentState}
          setHasEmail={setHasEmail}
        />
      );
    case "referral-rewards":
      return (
        <ReferralRewards
          prevState={prevState}
          setPrevState={setPrevState}
          setCurrentState={setCurrentState}
        />
      );
    case "terms":
      return (
        <Terms
          prevState={prevState}
          setCurrentState={setCurrentState}
          setPrevState={setPrevState}
        />
      );
  }
};

export default OnboardContainer;
