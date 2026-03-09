// Components
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/Form";
import { Text, textVariants } from "@/components/ui/Typography";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import { TermsOfServiceDocument } from "@/components/Terms/TermsOfServiceDocument";
import { CustomError } from "@/components/CustomError";
import { BackButton } from "../BackButton";

// Hooks
import { useOnboardingTransition } from "./useOnboardingTransition";
import { useUser } from "@/store/UserContext";
import { useForm } from "react-hook-form";
import { useState } from "react";

// Actions
import { grantCreatorAccess } from "@/actions/users";

// Utils
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { cn } from "@/utils/tailwind";
import { z } from "zod";

// Types
import type { OnboardState } from "../OnboardContainer";

const ACCEPTED_TOS_SCHEMA = z
  .object({ acceptedTerms: z.boolean() })
  .refine((data) => data.acceptedTerms, {
    message: "You must accept the terms",
    path: ["acceptedTerms"],
  });

type AcceptedTosFormValues = z.infer<typeof ACCEPTED_TOS_SCHEMA>;

interface TermsProps {
  prevState: OnboardState;
  setCurrentState: (state: OnboardState) => void;
  setPrevState: (state: OnboardState) => void;
}

export const Terms = ({
  prevState,
  setCurrentState,
  setPrevState,
}: TermsProps) => {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<AcceptedTosFormValues>({
    resolver: zodResolver(ACCEPTED_TOS_SCHEMA),
    defaultValues: { acceptedTerms: false },
    reValidateMode: "onSubmit",
  });

  const { control, handleSubmit } = form;
  const checked = form.watch("acceptedTerms");
  const { userId, jwt, session, refreshUser } = useUser();

  const { handleBack, isExiting } = useOnboardingTransition({
    currentState: "terms",
    prevState,
    hasEmail: true,
    isLabel: session?.isLabel,
    setCurrentState,
    setPrevState,
  });

  const handleBackClick = handleBack;

  const onSubmit = async () => {
    setSubmitting(true);
    setError(null);

    if (!userId || !jwt || !session) {
      setError("It appears you're logged out, please log in and try again");
      setSubmitting(false);
      return;
    }

    let complete = false;

    try {
      const { success, error } = await grantCreatorAccess(
        userId,
        jwt,
        session.isLabel,
      );
      complete = success;
      await refreshUser(true); // update user session w/ new creator status
      if (!success) throw error;
    } catch (_error) {
      setError("We're having trouble saving your response, please try again");
      setSubmitting(false);
    }
    if (complete) router.push("/upload");
  };
  return (
    <>
      <BackButton
        onClick={handleBackClick}
        className={cn(
          isExiting &&
            !["referral-rewards", "label-flow"].includes(prevState) &&
            "animate-slide-out-to-left-slow",
          prevState === "label-access-granted" &&
            "animate-slide-in-from-right-slow",
        )}
      />
      <div
        className={cn(
          "flex max-w-[410px] flex-col items-center justify-center gap-4 -mt-12",
          isExiting
            ? "animate-slide-out-to-left-slow"
            : "animate-slide-in-from-right-slow",
        )}
      >
        <div className="flex flex-col items-center justify-center gap-2">
          <Text variant="textEmphasis" className="text-center">
            Terms of Service
          </Text>
          <Text className="text-pretty text-center">
            We know nobody likes a terms document, but it is indeed our
            obligation to ask that you read, understand, and agree to it before
            uploading on Catalog. Thanks!
          </Text>
        </div>
        <div
          className="scrollbar-visible max-h-[370px] overflow-y-auto rounded-lg border border-border"
          style={{
            scrollbarWidth: "auto", // For Firefox
            scrollbarColor: "auto", // For Firefox
          }}
        >
          <TermsOfServiceDocument />
        </div>
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4">
            <FormField
              control={control}
              name="acceptedTerms"
              render={({ field }) => (
                <FormItem className="flex w-full items-start justify-start gap-2 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={submitting}
                      className="mt-[3px]"
                    />
                  </FormControl>
                  <FormLabel
                    className={cn(
                      textVariants({ variant: "textSmall" }),
                      "!font-medium !leading-1.4 cursor-pointer",
                    )}
                  >
                    I&apos;ve read and agree to these terms
                  </FormLabel>
                </FormItem>
              )}
            />
            <Button
              type="submit"
              variant="brand"
              disabled={submitting || !checked}
            >
              {submitting ? "Taking you to upload..." : "Continue"}
            </Button>
            {error && <CustomError error={error} />}
          </form>
        </Form>
      </div>
    </>
  );
};
