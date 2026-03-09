// Components
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
  FormLabel,
} from "@/components/ui/Form";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/Select";
import { Text } from "@/components/ui/Typography";

// Hooks
import { useIsUploadFormDraft } from "@/hooks/useIsUploadFormDraft";

// Constants
import { RELEASE_VISIBILITY } from "@/constants/release";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { Control } from "react-hook-form";

interface ReleaseVisibilityPickerProps {
  control: Control<UploadFormValues>;
  disabled?: boolean;
  onVisibilityManualSelect?: () => void;
  isUploadingMedia: boolean;
}

export const ReleaseVisibilityPicker = ({
  isUploadingMedia,
  control,
  disabled,
  onVisibilityManualSelect,
}: ReleaseVisibilityPickerProps) => {
  const { isDraft } = useIsUploadFormDraft({ isUploadingMedia });
  return (
    <FormField
      control={control}
      name="releaseVisibility"
      render={({ field }) => (
        <FormItem className="w-1/2">
          <FormLabel>Visibility</FormLabel>
          <FormControl>
            <Select
              onValueChange={(value) => {
                field.onChange(value);
                onVisibilityManualSelect?.();
              }}
              value={field.value}
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Private" />
              </SelectTrigger>
              <SelectContent defaultValue="Private">
                {Object.values(RELEASE_VISIBILITY).map((visibility) => (
                  <SelectItem key={visibility} value={visibility}>
                    <Text>
                      {isDraft && visibility === "Private"
                        ? "Draft"
                        : visibility}
                    </Text>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
