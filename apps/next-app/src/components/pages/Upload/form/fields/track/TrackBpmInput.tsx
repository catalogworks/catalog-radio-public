// Components
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/Form";
import { Input } from "@/components/ui/Input";

// Hooks
import { useController, useFormContext } from "react-hook-form";

// Utils
import { blockInvalidCharsForBpmInput } from "@/utils/upload";
import { sanitizeBpmInput } from "@/utils/forms";
import { cn } from "@/utils/tailwind";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";

type TrackBpmInputProps = {
  fieldName: `tracks.${number}.bpm`;
  disabled: boolean;
  className?: string;
};
export const TrackBpmInput = ({
  fieldName,
  disabled,
  className,
}: TrackBpmInputProps) => {
  const { control } = useFormContext<UploadFormValues>();

  const {
    field: { onChange: setTrackBpm },
  } = useController({ name: fieldName, control });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    const sanitizedValue = sanitizeBpmInput(value);
    setTrackBpm(sanitizedValue);
  };

  return (
    <FormField
      key={fieldName}
      name={fieldName}
      control={control}
      render={({ field }) => (
        <FormItem aria-required className={cn("mt-4", className)}>
          <FormLabel>BPM</FormLabel>
          <FormControl>
            <Input
              {...field}
              type="number"
              onChange={handleChange}
              onKeyDown={blockInvalidCharsForBpmInput}
              onWheel={(e) => (e.target as HTMLInputElement).blur()}
              disabled={disabled}
              min="0"
              max="300"
              step="1"
              autoComplete="off"
              placeholder="120"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
