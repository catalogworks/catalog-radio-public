// Components
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/Form";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Typography";
import { PriceInputTooltip } from "../PriceInputTooltip";

// Hooks
import { useController } from "react-hook-form";

// Utils
import { sanitizePriceInput } from "@/utils/forms";
import { blockInvalidCharsForNumberInput } from "@/utils/upload";

// Types
import type { ReleaseCustomField } from "@/types/form";

export const ReleasePriceInput = ({
  control,
  disabled,
}: ReleaseCustomField) => {
  const { field: releasePriceField } = useController({
    name: "releasePrice",
    control,
  });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    const sanitizedValue = sanitizePriceInput(value);

    if (sanitizedValue !== null) {
      releasePriceField.onChange(sanitizedValue);
    }
  };

  return (
    <FormField
      control={control}
      name="releasePrice"
      render={({ field }) => (
        <FormItem className="w-full">
          <div className="flex items-center gap-1">
            <FormLabel className="my-1.5">Price</FormLabel>
            <PriceInputTooltip />
          </div>
          <FormControl>
            <Input
              placeholder="0.00"
              {...field}
              type="number"
              onChange={handleChange}
              min="0"
              step="0.01"
              onKeyDown={blockInvalidCharsForNumberInput}
              onWheel={(e) => (e.target as HTMLInputElement).blur()}
              disabled={disabled}
              autoComplete="off"
              className="leading-1.6"
              endAdornment={
                <Text
                  variant="textEmphasis"
                  className="font-semibold text-muted-foreground"
                >
                  USD
                </Text>
              }
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
