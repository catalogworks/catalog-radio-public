// Components
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/Form";
import { Switch } from "@/components/ui/Switch";

// Utils
import { textVariants } from "@/components/ui/Typography";
import { cn } from "@/utils/tailwind";

// Hooks
import { useFormContext, useWatch } from "react-hook-form";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";

type PlayabilitySwitchProps = {
  fieldName: `tracks.${number}.buyToPlay` | "releaseBuyToPlay";
  disabled: boolean;
};

export const PlayabilitySwitch = ({
  fieldName,
  disabled,
}: PlayabilitySwitchProps) => {
  const { control, setValue } = useFormContext<UploadFormValues>();
  const tracks = useWatch({ control, name: "tracks" });

  const onChange = (checked: boolean) => {
    setValue(fieldName, checked);
    if (fieldName === "releaseBuyToPlay" && !checked) {
      const updatedTracks = tracks.map((t) => ({ ...t, buyToPlay: false }));
      setValue("tracks", updatedTracks);
    }
  };

  return (
    <FormField
      control={control}
      name={fieldName}
      render={({ field }) => (
        <FormItem className="flex flex-row items-center justify-between">
          <div className="space-y-0.5">
            <FormLabel>Require purchase to listen </FormLabel>
            <FormDescription
              className={cn(
                textVariants({ variant: "text" }),
                "text-muted-foreground",
              )}
            >
              Prevent playback of this{" "}
              {fieldName === "releaseBuyToPlay" ? "release" : "track"} until
              it&apos;s purchased
            </FormDescription>
          </div>
          <FormControl>
            <Switch
              checked={field.value}
              disabled={disabled}
              onCheckedChange={(checked) => {
                field.onChange(checked);
                onChange(checked);
              }}
            />
          </FormControl>
        </FormItem>
      )}
    />
  );
};
