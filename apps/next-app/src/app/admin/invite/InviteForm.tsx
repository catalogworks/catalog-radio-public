"use client";

// Components
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";
import { Heading, textVariants } from "@/components/ui/Typography";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CustomError } from "@/components/CustomError";

// Hooks
import { useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/store/UserContext";
import { useForm } from "react-hook-form";
import { useState } from "react";

// Utils
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/utils/tailwind";
import { toast } from "sonner";

// Actions
import { dispatchOnboardingEmail } from "@/actions/email";
import { inviteUser } from "@/actions/users";

// Constants
import {
  INVITE_FORM_DEFAULT_VALUES,
  INVITE_FORM_SCHEMA,
} from "@/constants/forms/invite";
import {
  MAX_USER_NAME_LENGTH,
  MIN_USER_NAME_LENGTH,
} from "@/constants/forms/minMax";
import { DUPLICATE_EMAIL, DUPLICATE_HANDLE } from "@/constants/errors";

// Types
import type { z } from "zod";

export const InviteForm = () => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { jwt, user, userId } = useUser();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof INVITE_FORM_SCHEMA>>({
    resolver: zodResolver(INVITE_FORM_SCHEMA),
    defaultValues: INVITE_FORM_DEFAULT_VALUES,
  });

  const onSubmit = async (values: z.infer<typeof INVITE_FORM_SCHEMA>) => {
    setSubmitting(true);
    setError(null);

    const { name, email, isLabel, sendEmail } = values;

    try {
      if (!jwt || !user || !userId) {
        throw new Error("You must be logged in to onboard an artist");
      }

      const inviteUserRes = await inviteUser(name, email, userId, isLabel);
      const { success, message, createdUser } = inviteUserRes;
      if (!success || !createdUser?.handle) throw new Error(message);

      if (sendEmail) {
        const sendEmailRes = await dispatchOnboardingEmail(
          name,
          createdUser.handle,
          email,
          user.handle,
          !!isLabel,
        );
        if (!sendEmailRes.success) throw new Error(sendEmailRes.message);
      }

      form.reset();
      toast.success(
        `${isLabel ? "Label" : "Artist"} access granted to ${name ? name : email}`,
      );

      await queryClient.invalidateQueries({ queryKey: ["get-creators"] }); // refresh the <InviteTracker> table
    } catch (e) {
      const error = e as Error;
      let message = error.message;
      if (message === DUPLICATE_HANDLE) {
        message = "A user already exists with that handle";
      } else if (message === DUPLICATE_EMAIL) {
        message = "A user already exists with that email";
      }
      setError(message);
      console.error("Error onboarding user:", error);
      toast.error(`There was an issue inviting ${name}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-80 flex-col space-y-4 p-5">
      <Heading variant="h2">Invite form</Heading>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Display name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={submitting}
                    minLength={MIN_USER_NAME_LENGTH}
                    maxLength={MAX_USER_NAME_LENGTH}
                    placeholder="Enter name"
                    autoFocus={true}
                    autoComplete="off"
                    required={false}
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
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    disabled={submitting}
                    minLength={MIN_USER_NAME_LENGTH}
                    maxLength={MAX_USER_NAME_LENGTH}
                    placeholder="Enter email address"
                    autoComplete="off"
                    required={true}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="isLabel"
            render={({ field }) => (
              <FormItem
                aria-required
                className="flex items-start gap-4 space-y-0"
              >
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="mt-1"
                  />
                </FormControl>
                <FormLabel
                  className={cn(
                    textVariants({ variant: "textSmall" }),
                    "!font-medium !leading-1.4",
                  )}
                >
                  Invite as a label
                </FormLabel>
              </FormItem>
            )}
          />
          {user?.isAdmin && (
            <FormField
              control={form.control}
              name="sendEmail"
              render={({ field }) => (
                <FormItem
                  aria-required
                  className="flex items-start gap-4 space-y-0"
                >
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="mt-1"
                    />
                  </FormControl>
                  <FormLabel
                    className={cn(
                      textVariants({ variant: "textSmall" }),
                      "!font-medium !leading-1.4",
                    )}
                  >
                    Send onboarding email
                  </FormLabel>
                </FormItem>
              )}
            />
          )}
          <Button type="submit" disabled={submitting}>
            {submitting ? "Inviting..." : "Invite"}
          </Button>
          {error && (
            <CustomError error={error} className="mt-4 justify-start" />
          )}
        </form>
      </Form>
    </div>
  );
};
