// Components
import { DateTimePicker } from "@/components/DateTimePicker";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/Form";

// Types
import type { Control } from "react-hook-form";
import type { UploadFormValues } from "@/constants/forms/upload/upload";

interface ReleaseDatePickerProps {
  control: Control<UploadFormValues>;
  disabled?: boolean;
  hideTime?: boolean;
  showEmptyDate?: boolean;
  onDateManualSelect?: () => void;
}

export function ReleaseDatePicker({
  control,
  disabled,
  hideTime,
  showEmptyDate,
  onDateManualSelect,
}: ReleaseDatePickerProps) {
  return (
    <FormField
      control={control}
      name="releaseDate"
      render={({ field: { value, onChange } }) => (
        <FormItem className="w-1/2">
          <FormLabel>Release date</FormLabel>
          <FormControl>
            <DateTimePicker
              value={value || new Date()}
              onChange={(date) => {
                onChange(date);
                onDateManualSelect?.();
              }}
              disabled={disabled}
              hideTime={hideTime}
              reset={value === undefined}
              showEmptyDate={showEmptyDate}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
