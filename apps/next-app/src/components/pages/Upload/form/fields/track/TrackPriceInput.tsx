import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/Form";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Check } from "lucide-react";
import { PriceInputTooltip } from "../PriceInputTooltip";

// Hooks
import { useState } from "react";
import { useController, useFormContext } from "react-hook-form";

// Utils
import { blockInvalidCharsForNumberInput } from "@/utils/upload";
import { sanitizePriceInput } from "@/utils/forms";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";

type TrackPriceInputProps = {
  fieldName: `tracks.${number}.price`;
  disabled: boolean;
  applyPriceToAllTracks: (price: string) => void;
};

export const TrackPriceInput = ({
  fieldName,
  disabled,
  applyPriceToAllTracks,
}: TrackPriceInputProps) => {
  const { control } = useFormContext<UploadFormValues>();
  const { field: trackPriceField } = useController({
    name: fieldName,
    control,
  });

  const [applyButtonPressed, setApplyButtonPressed] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    const sanitizedValue = sanitizePriceInput(value);

    if (sanitizedValue !== null) {
      trackPriceField.onChange(sanitizedValue);
    }
  };

  const handleApplySamePrice = () => {
    const currentPrice = trackPriceField.value;
    if (!Number.isNaN(currentPrice) && !!currentPrice) {
      applyPriceToAllTracks(currentPrice);
      setApplyButtonPressed(true);
      setTimeout(() => {
        setApplyButtonPressed(false);
      }, 2000);
    }
  };

  return (
    <FormField
      key={fieldName}
      name={fieldName}
      control={control}
      render={({ field }) => (
        <FormItem aria-required className="w-1/2">
          <div className="flex items-center gap-1">
            <FormLabel className="my-1.5">Price</FormLabel>
            <PriceInputTooltip />
          </div>
          <div className="flex items-center gap-2">
            <FormControl>
              <Input
                {...field}
                type="number"
                onChange={handleChange}
                onKeyDown={blockInvalidCharsForNumberInput}
                onWheel={(e) => (e.target as HTMLInputElement).blur()}
                disabled={disabled}
                min="0"
                step="0.01"
                placeholder="0.00"
                autoComplete="off"
                className="shrink-0"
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
            {applyButtonPressed && (
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4" color="#6CB587" />
                <Text
                  variant="textSmall"
                  className="whitespace-nowrap text-muted-foreground"
                >
                  Applied to all
                </Text>
              </div>
            )}
            {field.value && !applyButtonPressed && (
              <Button
                type="button"
                variant="link"
                onClick={handleApplySamePrice}
                disabled={disabled}
                className="ml-2 whitespace-nowrap text-sm text-muted-foreground"
              >
                Apply price to all tracks
              </Button>
            )}
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
