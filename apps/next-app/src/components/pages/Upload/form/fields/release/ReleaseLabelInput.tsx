// Components
import { Input } from "@/components/ui/Input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";

// Types
import type { ReleaseCustomField } from "@/types/form";

type ReleaseLabelInputProps = ReleaseCustomField & {
  creatorName: string;
  isLabel: boolean;
};

export const ReleaseLabelInput = ({
  creatorName,
  isLabel,
  control,
  disabled,
}: ReleaseLabelInputProps) => {
  return (
    <FormField
      control={control}
      name="releaseLabel"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Label</FormLabel>
          <FormControl>
            <Input
              {...field}
              placeholder="Leave blank for self-released"
              value={isLabel ? creatorName : field.value}
              disabled={disabled || isLabel}
              autoComplete="off"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
