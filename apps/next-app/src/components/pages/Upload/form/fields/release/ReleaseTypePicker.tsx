// Components
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
} from "@/components/ui/Select";
import { Text } from "@/components/ui/Typography";

// Hooks
import { useController } from "react-hook-form";
import { useUser } from "@/store/UserContext";

// Constants
import { RELEASE_TYPE } from "@/constants/release";
const { SINGLE, COMPILATION } = RELEASE_TYPE;

// Types
import type { ReleaseCustomField } from "@/types/form";

type ReleaseTypePickerProps = ReleaseCustomField & {
  numberOfTracks: number;
  releaseType: RELEASE_TYPE;
  setUserChangedReleaseType: (value: boolean) => void;
};

export const ReleaseTypePicker = ({
  control,
  disabled,
  numberOfTracks,
  releaseType,
  setUserChangedReleaseType,
}: ReleaseTypePickerProps) => {
  const { field } = useController({ name: "releaseType", control });
  const { session } = useUser();

  const isReleaseTypeDisabled = (type: RELEASE_TYPE) => {
    switch (true) {
      case numberOfTracks === 1:
        return type !== SINGLE;
      case numberOfTracks > 1:
        return type === SINGLE;
      default:
        return false;
    }
  };
  const handleChange = (newValue: RELEASE_TYPE) => {
    field.onChange(newValue);
    setUserChangedReleaseType(true);
  };

  const enabledReleaseTypes = session?.isLabel
    ? Object.values(RELEASE_TYPE)
    : Object.values(RELEASE_TYPE).filter((type) => type !== COMPILATION);

  return (
    <FormField
      control={control}
      name="releaseType"
      render={() => (
        <FormItem aria-required className="w-full">
          <FormLabel>Release type</FormLabel>
          <Select
            onValueChange={handleChange}
            value={releaseType}
            disabled={disabled}
            defaultValue={releaseType}
          >
            <FormControl>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
            </FormControl>
            <SelectContent {...field}>
              {enabledReleaseTypes.map((type) => (
                <SelectItem
                  disabled={isReleaseTypeDisabled(type)}
                  key={type}
                  value={type}
                >
                  <Text variant="text">{type}</Text>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
