"use client";

// Components
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/Form";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { BackButton } from "../BackButton";
import { CustomError } from "@/components/CustomError";

// Hooks
import { useOnboardingTransition } from "./useOnboardingTransition";
import { useUser } from "@/store/UserContext";
import { useForm } from "react-hook-form";
import { useRef, useState } from "react";

// Actions
import { updateEmail } from "@/actions/users";

// Utils
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/utils/tailwind";
import { z } from "zod";

// Constants
import { requiredEmailSchema } from "@/constants/forms/settings";

// Types
import type { OnboardState } from "../OnboardContainer";

const EMAIL_FORM_SCHEMA = z.object({ email: requiredEmailSchema });
type EmailFormValues = z.infer<typeof EMAIL_FORM_SCHEMA>;

interface AddEmailProps {
  prevState: OnboardState;
  setCurrentState: (state: OnboardState) => void;
  setHasEmail: (hasEmail: boolean) => void;
}

export const AddEmail = ({
  prevState,
  setCurrentState,
  setHasEmail,
}: AddEmailProps) => {
  const { userId, jwt } = useUser();

  const form = useForm<EmailFormValues>({
    resolver: zodResolver(EMAIL_FORM_SCHEMA),
    defaultValues: { email: "" },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const email = form.watch("email");
  const isValidEmail = requiredEmailSchema.safeParse(email).success;

  const { handleNext, handleBack, isExiting } = useOnboardingTransition({
    currentState: "add-email",
    prevState,
    hasEmail: false,
    setCurrentState,
    setPrevState: () => {}, // Not used in this component
  });

  const direction = useRef<"forwards" | "backwards">("forwards");

  const handleBackClick = () => {
    direction.current = "backwards";
    handleBack();
  };
  const goToTerms = () => {
    direction.current = "forwards";
    handleNext();
  };

  const onSubmit = async (values: EmailFormValues) => {
    if (!userId || !jwt) {
      return setError(
        "It appears you're logged out, please log in and try again",
      );
    }
    setIsSubmitting(true);
    setError(null);

    try {
      await updateEmail(userId, values.email, jwt);
      setHasEmail(true);
      goToTerms();
    } catch (_error) {
      setIsSubmitting(false);
      setError("There was an issue updating your email, please try again");
    }
  };

  return (
    <>
      <BackButton
        onClick={handleBackClick}
        className={cn(
          ["start", "label-access-granted"].includes(prevState) &&
            "animate-slide-in-from-right-slow",
          isExiting &&
            direction.current === "backwards" &&
            "animate-slide-out-to-left-slow",
        )}
      />
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-6",
          isExiting
            ? "animate-slide-out-to-left-slow"
            : "animate-slide-in-from-right-slow",
        )}
      >
        <Text className="text-center text-2xl leading-9">
          We appreciate our wallet users (!)
          <br />
          To upload, we require an email so we can send
          <br />
          you payout statements and account updates
        </Text>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex w-full !max-w-90 flex-col gap-y-6"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Email address"
                      disabled={isSubmitting}
                      aria-required
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isSubmitting || !isValidEmail}>
              {isSubmitting ? "Adding email..." : "Add email"}
            </Button>
            {error && <CustomError error={error} className="-mt-3" />}
          </form>
        </Form>
      </div>
    </>
  );
};
