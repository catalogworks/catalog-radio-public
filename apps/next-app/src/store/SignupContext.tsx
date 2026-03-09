// Components
import { Spinner } from "@/components/ui/Spinner";

// Hooks
import { createContext, useState, useContext, useEffect } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUser } from "./UserContext";

// Constants
import {
  NAME,
  SIGNUP_FORM_SCHEMA,
  WELCOME,
  type SignupFormValues,
  type OnboardingView,
} from "@/constants/forms/signup";
import { DEFAULT_PROFILE_LINKS } from "@/constants/forms/settings";

type SignupContextType = {
  view: OnboardingView;
  form: UseFormReturn<SignupFormValues>;
  setView: (view: OnboardingView) => void;
  resetFormErrors: () => void;
};

const SignupContext = createContext<SignupContextType | undefined>(undefined);

export const SignupProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { session, userIsLoading } = useUser();

  const [view, setView] = useState<OnboardingView>(NAME);

  useEffect(() => {
    if (!userIsLoading && !session?.jwt) setView(WELCOME);
  }, [userIsLoading, session]);

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(SIGNUP_FORM_SCHEMA),
    defaultValues: { name: "", links: DEFAULT_PROFILE_LINKS },
  });

  // keep the current form values & reset errors
  const resetFormErrors = () => form.reset(undefined, { keepValues: true });

  return (
    <SignupContext.Provider value={{ view, form, setView, resetFormErrors }}>
      {userIsLoading ? <Spinner /> : children}
    </SignupContext.Provider>
  );
};

export const useSignup = () => {
  const context = useContext(SignupContext);
  if (!context) {
    throw new Error("useSignup() must be used within <SignupProvider>");
  }
  return context;
};
