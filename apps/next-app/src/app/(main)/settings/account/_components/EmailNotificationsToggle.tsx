"use client";

// Components
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/Form";
import { textVariants } from "@/components/ui/Typography";
import { Checkbox } from "@/components/ui/Checkbox";

// Utils
import { cn } from "@/utils/tailwind";

// Types
import type { AccountSettingsFormValues } from "@/constants/forms/settings";
import type { Control } from "react-hook-form";


type EmailNotificationsToggleProps = {
  control: Control<AccountSettingsFormValues>;
  disabled: boolean;
  showPurchaseNotifications: boolean;
};

export const EmailNotificationsToggle = ({
  control,
  disabled,
  showPurchaseNotifications,
}: EmailNotificationsToggleProps) => (
  <div className="ml-1 flex flex-col gap-1">
    {showPurchaseNotifications && (
      <FormField
        control={control}
        name="purchaseEmailsEnabled"
        render={({ field }) => (
          <FormItem className="flex items-start gap-3 space-y-0">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
                disabled={disabled}
                className="mt-[3px]"
              />
            </FormControl>
            <FormLabel
              className={cn(
                textVariants({ variant: "textSmall" }),
                "!font-medium !leading-1.4",
              )}
            >
              Email me when my music is purchased
            </FormLabel>
          </FormItem>
        )}
      />
    )}
    <FormField
      control={control}
      name="releasePublishedEmailsEnabled"
      render={({ field }) => (
        <FormItem className="flex items-start gap-3 space-y-0">
          <FormControl>
            <Checkbox
              checked={field.value}
              onCheckedChange={field.onChange}
              disabled={disabled}
              className="mt-[3px]"
            />
          </FormControl>
          <FormLabel
            className={cn(
              textVariants({ variant: "textSmall" }),
              "!font-medium !leading-1.4",
            )}
          >
            Email me when artists/labels I follow release new music
          </FormLabel>
        </FormItem>
      )}
    />
    <FormField
      control={control}
      name="referralEmailsEnabled"
      render={({ field }) => (
        <FormItem className="flex items-start gap-3 space-y-0">
          <FormControl>
            <Checkbox
              checked={field.value}
              onCheckedChange={field.onChange}
              disabled={disabled}
              className="mt-[3px]"
            />
          </FormControl>
          <FormLabel
            className={cn(
              textVariants({ variant: "textSmall" }),
              "!font-medium !leading-1.4",
            )}
          >
            Email me when I earn from a referral reward
          </FormLabel>
        </FormItem>
      )}
    />
  </div>
);
