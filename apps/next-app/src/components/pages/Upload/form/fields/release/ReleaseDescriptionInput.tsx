// Components
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/Form";
import { TextArea } from "@/components/ui/TextArea";

// Constants
import { MAX_DESCRIPTION_LENGTH } from "@/constants/forms/minMax";

// Types
import type { ReleaseCustomField } from "@/types/form";

export const ReleaseDescriptionInput = ({
  control,
  disabled,
}: ReleaseCustomField) => {
  return (
    <FormField
      control={control}
      name="releaseDescription"
      rules={{
        validate: (value) => {
          const byteLength = new TextEncoder().encode(value || "").length;
          return (
            byteLength <= MAX_DESCRIPTION_LENGTH ||
            `Description cannot be more than ${MAX_DESCRIPTION_LENGTH} characters`
          );
        },
      }}
      render={({ field }) => (
        <FormItem>
          <FormLabel>Description</FormLabel>
          <FormControl>
            <TextArea
              {...field}
              maxLength={MAX_DESCRIPTION_LENGTH}
              placeholder="Share something people should know about your release"
              disabled={disabled}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
