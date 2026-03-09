// Components
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/Form";
import { Input } from "@/components/ui/Input";

// Constants
import { MAX_USER_NAME_LENGTH } from "@/constants/forms/minMax";

// Types
import type { SignupFormValues } from "@/constants/forms/signup";
import type { Control } from "react-hook-form";

type NameInputProps = {
  control: Control<SignupFormValues>;
  disabled: boolean;
  placeholder: string;
};

export const NameInput = ({
  control,
  disabled,
  placeholder,
}: NameInputProps) => (
  <FormField
    control={control}
    name="name"
    render={({ field }) => (
      <FormItem aria-required className="w-full">
        <FormControl>
          <Input
            className="border-input-brighter bg-transparent"
            placeholder={placeholder}
            disabled={disabled}
            maxLength={MAX_USER_NAME_LENGTH}
            autoComplete="off"
            autoFocus
            {...field}
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

NameInput.displayName = "NameInput";
