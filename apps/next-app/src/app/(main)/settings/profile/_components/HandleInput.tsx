// Components
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";
import { Text } from "@/components/ui/Typography";
import { Input } from "@/components/ui/Input";

// Types
import type { ProfileSettingsFormValues } from "@/constants/forms/settings";
import type { Control } from "react-hook-form";

type HandleInputProps = {
  control: Control<ProfileSettingsFormValues>;
  disabled: boolean;
};

export const HandleInput = ({ control, disabled }: HandleInputProps) => (
  <FormField
    control={control}
    name="handle"
    render={({ field }) => (
      <FormItem aria-required>
        <FormLabel>Username</FormLabel>
        <FormControl>
          <Input
            placeholder="Enter username"
            disabled={disabled}
            {...field}
            startAdornment={
              <Text variant="textEmphasis" className="text-muted-foreground">
                @
              </Text>
            }
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);
