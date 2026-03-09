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

// Utils
import { blockInvalidCharsForBpmInput } from "@/utils/upload";
import { sanitizePlayLimitInput } from "@/utils/forms";

// Hooks
import { useController, type Control } from "react-hook-form";

// Types
import type { AccountSettingsFormValues } from "@/constants/forms/settings";

type PlayLimitInputProps = {
  control: Control<AccountSettingsFormValues>;
  disabled: boolean;
};

export const PlayLimitInput = ({ control, disabled }: PlayLimitInputProps) => {
  const {
    field: { value, onChange },
  } = useController({ name: "playLimit", control });

  const handlePlayLimitChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const inputValue = event.target.value;
    if (!inputValue) return onChange("");

    const sanitizedValue = sanitizePlayLimitInput(inputValue);
    if (sanitizedValue) onChange(sanitizedValue);
  };

  const displayValue =
    value === undefined || value === null ? "" : String(value);

  return (
    <FormField
      control={control}
      name="playLimit"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Play limit</FormLabel>
          <FormControl>
            <Input
              {...field}
              value={displayValue}
              onChange={handlePlayLimitChange}
              onKeyDown={blockInvalidCharsForBpmInput}
              onWheel={(e) => (e.target as HTMLInputElement).blur()}
              disabled={disabled}
              required={false}
              type="number"
              min={1}
              max={99}
              step={1}
              placeholder="1-99"
            />
          </FormControl>
          <FormDescription>
            The number of times each of your tracks can be played before a
            purchase is required. Leave blank for unlimited plays.
          </FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
