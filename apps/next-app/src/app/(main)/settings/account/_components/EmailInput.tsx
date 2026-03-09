// Components
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Image from "next/image";

// Types
import type { AccountSettingsFormValues } from "@/constants/forms/settings";
import type { Control } from "react-hook-form";
import { cn } from "@/utils/tailwind";

type EmailInputProps = {
  control: Control<AccountSettingsFormValues>;
  disabled: boolean;
  required: boolean;
  updateButtonDisabled: boolean;
  showUpdateButton: boolean;
  updatePrivyEmail: () => void;
};

export const EmailInput = ({
  control,
  disabled,
  required,
  updateButtonDisabled,
  showUpdateButton,
  updatePrivyEmail,
}: EmailInputProps) => (
  <FormField
    control={control}
    name="email"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Email</FormLabel>
        <FormControl>
          <Input
            aria-required={required}
            placeholder="Enter email address"
            disabled={disabled}
            {...field}
            className={cn(
              showUpdateButton && "!pr-0 [&_input]:!cursor-default",
            )}
            endAdornment={
              showUpdateButton ? (
                <Button
                  variant="iconGhost"
                  disabled={updateButtonDisabled}
                  onClick={updatePrivyEmail}
                  className="!hover:cursor-pointer opacity-50 transition-opacity duration-200 hover:opacity-100"
                >
                  <Image
                    src="/assets/icons/misc/edit.svg"
                    width={16}
                    height={16}
                    alt="Update email"
                    draggable="false"
                    className="select-none"
                  />
                </Button>
              ) : undefined
            }
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);
