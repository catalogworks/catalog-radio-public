// Components
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";
import { TextArea } from "@/components/ui/TextArea";

// Constants
import { MAX_USER_BIO_LENGTH } from "@/constants/forms/minMax";

// Types
import type { ProfileSettingsFormValues } from "@/constants/forms/settings";
import type { Control } from "react-hook-form";

type BioInputProps = {
  control: Control<ProfileSettingsFormValues>;
  disabled: boolean;
};

export const BioInput = ({ control, disabled }: BioInputProps) => (
  <FormField
    control={control}
    name="bio"
    render={({ field }) => (
      <FormItem aria-required>
        <FormLabel>Bio</FormLabel>
        <FormControl>
          <TextArea
            {...field}
            maxLength={MAX_USER_BIO_LENGTH}
            placeholder={`1-${MAX_USER_BIO_LENGTH} characters`}
            disabled={disabled}
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);
