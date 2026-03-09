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

// Hooks
import { useFormContext, useWatch } from "react-hook-form";
import { useUser } from "@/store/UserContext";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";

// Constants
import { RELEASE_TYPE } from "@/constants/release";

type TrackTitleInputProps = {
  fieldName: `tracks.${number}.title`;
  disabled: boolean;
};

export const TrackTitleInput = ({
  fieldName,
  disabled,
}: TrackTitleInputProps) => {
  const { control } = useFormContext<UploadFormValues>();

  const trackArtistsKey = fieldName.replace(
    "title",
    "trackArtists",
  ) as `tracks.${number}.trackArtists`;
  const trackArtists = useWatch({ control, name: trackArtistsKey });

  // we show a caption if the label is set as track artist, in a compilation
  const { userId } = useUser();
  const isLabelSetAsTrackArtist = trackArtists?.some((x) => x.id === userId);

  const releaseType = useWatch({ control, name: "releaseType" });

  return (
    <FormField
      key={fieldName}
      name={fieldName}
      control={control}
      render={({ field }) => (
        <FormItem aria-required>
          <FormLabel>Track name</FormLabel>
          <FormControl>
            <div className="flex flex-col gap-1">
              <Input
                {...field}
                placeholder="Track name"
                autoComplete="off"
                disabled={disabled}
              />
              {releaseType === RELEASE_TYPE.COMPILATION &&
                isLabelSetAsTrackArtist && (
                  <Text variant="caption">
                    If you&apos;re including the label as the artist, use
                    &quot;Artist - Title&quot; formatting here
                  </Text>
                )}
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
