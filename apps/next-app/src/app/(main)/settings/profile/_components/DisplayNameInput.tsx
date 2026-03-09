// Components
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";
import { Input } from "@/components/ui/Input";

// Types
import type { ProfileSettingsFormValues } from "@/constants/forms/settings";
import type { Control } from "react-hook-form";

type DisplayNameInputProps = {
  control: Control<ProfileSettingsFormValues>;
  disabled: boolean;
  showDescription: boolean;
};

export const DisplayNameInput = ({
  control,
  disabled,
  showDescription,
}: DisplayNameInputProps) => (
  <FormField
    control={control}
    name="name"
    render={({ field }) => (
      <FormItem aria-required>
        <FormLabel>Display name</FormLabel>
        <FormControl>
          <Input placeholder="Enter name" disabled={disabled} {...field} />
        </FormControl>
        {showDescription && (
          <FormDescription>
            Use the name you want displayed on your releases
          </FormDescription>
        )}
        <FormMessage />
      </FormItem>
    )}
  />
);
