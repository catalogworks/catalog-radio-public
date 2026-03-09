"use client";

// Components
import { Heading } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Form } from "@/components/ui/Form";
import { NameInput } from "./NameInput";

// Hooks
import { useSignup } from "@/store/SignupContext";
import { useUser } from "@/store/UserContext";
import { useMemo } from "react";

// Actions
import { updateNameAndHandle } from "@/actions/users";

// Utils
import { trackClientEvent } from "@/utils/events/client";

// Constants
import {
  ARTIST_SIGNUP,
  LISTENER_SIGNUP,
  LABEL_SIGNUP,
  SIGNUP_PAGE,
} from "@/constants/mixpanel";
import type { Address } from "viem";
import { PROFILE } from "@/constants/forms/signup";

type NameFormProps = {
  isArtist: boolean;
  isLabel: boolean;
  nameAndHandleUpdated: boolean;
  setNameAndHandleUpdated: (updated: boolean) => void;
};

export const NameForm = ({
  isArtist,
  isLabel,
  nameAndHandleUpdated,
  setNameAndHandleUpdated,
}: NameFormProps) => {
  const { jwt, user, refreshUser } = useUser();
  const { form, setView } = useSignup();
  const { control, watch } = form;

  const placeHolder = useMemo(
    () => `${isLabel ? "Label" : isArtist ? "Artist" : "Your"} name`,
    [isLabel, isArtist],
  );

  const { userId, name } = watch();

  const handleContinue = async () => {
    if (!jwt) throw new Error("No jwt provided");
    form.clearErrors("links"); // allow proceeding to bio form if there are invalid links

    const event = nameAndHandleUpdated
      ? undefined // don't track event if name and handle were already updated during this flow
      : isArtist
        ? ARTIST_SIGNUP
        : isLabel
          ? LABEL_SIGNUP
          : LISTENER_SIGNUP;

    updateNameAndHandle(name, userId as Address, jwt).then(
      () => refreshUser(true), // gets updated handle w/o preventing advancing to next step
    );
    event && trackClientEvent(event, { user, page: SIGNUP_PAGE });
    setNameAndHandleUpdated(true);
    setView(PROFILE);
  };

  return (
    <div className="flex w-full flex-col items-center gap-6 px-6 sm:w-[312px] sm:px-0">
      <Heading>What&apos;s your name?</Heading>
      <Form {...form}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleContinue();
          }}
          className="flex w-full flex-col items-center gap-6"
        >
          <NameInput
            control={control}
            disabled={false}
            placeholder={placeHolder}
          />
          <Button type="submit" disabled={!name.length}>
            Continue
          </Button>
        </form>
      </Form>
    </div>
  );
};
