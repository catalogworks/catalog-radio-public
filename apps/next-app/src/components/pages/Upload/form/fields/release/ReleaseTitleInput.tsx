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
import { useController } from "react-hook-form";

// Constants
import { MAX_TITLE_LENGTH } from "@/constants/forms/minMax";

// Types
import type { ReleaseCustomField } from "@/types/form";

type ReleaseTitleInputProps = ReleaseCustomField & {
  setIsReleaseTitleSet: React.Dispatch<React.SetStateAction<boolean>>;
};

export const ReleaseTitleInput = ({
  control,
  disabled,
  setIsReleaseTitleSet,
}: ReleaseTitleInputProps) => {
  const {
    field: { onChange: setReleaseTitle },
  } = useController({ control, name: "releaseTitle" });

  const {
    field: { value: tracks, onChange: setTracks },
  } = useController({ name: "tracks", control });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setReleaseTitle(e.target.value);
    setIsReleaseTitleSet(true);
    if (tracks?.length === 1) {
      tracks[0].title = e.target.value;
      setTracks(tracks);
    }
  };

  return (
    <FormField
      control={control}
      name="releaseTitle"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Title</FormLabel>
          <FormControl>
            <Input
              {...field}
              onChange={handleChange}
              placeholder="Release title"
              autoComplete="off"
              maxLength={MAX_TITLE_LENGTH}
              disabled={disabled}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
