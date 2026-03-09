"use client";

// Components
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/Form";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CustomError } from "@/components/CustomError";
import { BackButton } from "../BackButton";

// Hooks
import { useOnboardingTransition } from "./useOnboardingTransition";
import { useForm } from "react-hook-form";
import { useRef, useState } from "react";

// Utils
import { captureException, setContext } from "@sentry/nextjs";
import { trackClientEvent } from "@/utils/events/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { getAccess } from "@/utils/api/sheety";
import { cn } from "@/utils/tailwind";

// Constants
import { C2_ACCESS_REQUESTED } from "@/constants/mixpanel";
import { IS_PROD_ENV } from "@/constants/env";

// Types
import {
  LABEL_ACCESS_REQUEST_FORM_SCHEMA,
  type LabelAccessRequestFormValues,
} from "@/constants/forms/onboard";
import type { OnboardState } from "../OnboardContainer";

interface LabelFormProps {
  setPrevState?: (state: OnboardState) => void;
  setCurrentState?: (state: OnboardState) => void;
  setIsSubmitted?: (isSubmitted: boolean) => void;
}

export const LabelForm = ({
  setPrevState, // used by /onboard flow
  setCurrentState, // used by /onboard flow
  setIsSubmitted, // used by <LabelRequestAccessCredenza />
}: LabelFormProps) => {
  const { isExiting, handleNext, handleBack } = useOnboardingTransition({
    currentState: "label-form",
    prevState: "label-flow",
    hasEmail: false, // Not relevant for this state
    setCurrentState: setCurrentState || (() => {}),
    setPrevState: setPrevState || (() => {}),
  });

  const direction = useRef<"forwards" | "backwards">("forwards");

  const form = useForm<LabelAccessRequestFormValues>({
    resolver: zodResolver(LABEL_ACCESS_REQUEST_FORM_SCHEMA),
    defaultValues: { labelName: "", musicLink: "", email: "" },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBackClick = () => {
    direction.current = "backwards";
    handleBack();
  };

  const handleSuccess = () => {
    direction.current = "forwards";
    handleNext();
  };

  const onSubmit = async (values: LabelAccessRequestFormValues) => {
    setIsSubmitting(true);
    setError(null);
    trackClientEvent(C2_ACCESS_REQUESTED, values);

    const { labelName: name, musicLink, email } = values;
    const req = {
      email,
      name,
      isArtist: false,
      isLabel: true,
      musicLink,
      timestamp: new Date(),
    };
    const getAccessFormValues = {
      ...(IS_PROD_ENV ? { accessRequest: req } : { dev: req }), // dev vs prod sheets
    };

    try {
      await getAccess(getAccessFormValues); // submit form data to sheety
      setCurrentState?.("label-submitted");
      setIsSubmitted?.(true);
      if (setCurrentState) handleSuccess();
    } catch (error) {
      setIsSubmitting(false);
      setError("There was an issue submitting your request, please try again");
      setContext("form data", { data: values });
      captureException(error);
    }
  };

  return (
    <>
      {!!setCurrentState && (
        <BackButton
          onClick={handleBackClick}
          className={cn(
            isExiting &&
              direction.current === "forwards" &&
              "animate-slide-out-to-left-slow",
          )}
        />
      )}
      <div
        className={cn(
          "flex flex-col",
          setCurrentState
            ? "gap-8 mx-auto max-w-xl justify-center items-center -mt-12"
            : "gap-4 w-full",
          !!setCurrentState &&
            (isExiting
              ? "animate-slide-out-to-left-slow"
              : "animate-slide-in-from-right-slow"),
        )}
        style={{ animationDuration: isExiting ? "300ms" : "750ms" }}
      >
        <Text className={cn(!!setCurrentState && "text-center text-2xl")}>
          If approved, we&apos;ll email you with onboarding instructions
        </Text>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className={cn(
              "flex w-full flex-col",
              setCurrentState ? "gap-y-8 max-w-100" : "gap-y-6",
              !!setCurrentState &&
                (isExiting
                  ? "animate-slide-out-to-left-slow"
                  : "animate-slide-in-from-right-slow"),
            )}
          >
            <FormField
              control={form.control}
              name="labelName"
              render={({ field }) => (
                <FormItem aria-required>
                  <FormLabel>Label name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Label name"
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="musicLink"
              render={({ field }) => (
                <FormItem aria-required>
                  <FormLabel>Music link</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Label website, Bandcamp, Spotify, etc"
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem aria-required>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Email address"
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>
                    Use a public facing email that&apos;s listed on your site or
                    socials to help us confirm you&apos;re affiliated with the
                    label
                  </FormDescription>
                </FormItem>
              )}
            />
            <Button type="submit" variant="brand" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
            {error && <CustomError error={error} className="-mt-3" />}
          </form>
        </Form>
      </div>
    </>
  );
};
