// Components
import { Text, Heading } from "@/components/ui/Typography";

// Hooks
import { useFormContext, useWatch } from "react-hook-form";

// Utils
import { getTracksText } from "@/utils/strings";
import { cn } from "@/utils/tailwind";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";

type ReleaseNameProps = { artistName: string; viewRelease: () => void };

export const ReleaseName = ({ artistName, viewRelease }: ReleaseNameProps) => {
  const { control } = useFormContext<UploadFormValues>();
  const tracks = useWatch({ control, name: "tracks" });
  const releaseTitle = useWatch({ control, name: "releaseTitle" });
  const releaseType = useWatch({ control, name: "releaseType" });

  const numTracks = tracks.length;
  const releaseName = releaseTitle ? releaseTitle : "Release title";

  return (
    <div className="flex flex-col py-5">
      <Text
        className={cn(
          "cursor-pointer select-none text-xl w-min max-w-100 truncate hover:underline",
          !releaseTitle.length && "text-muted-foreground",
        )}
        onClick={viewRelease}
      >
        {releaseName}
      </Text>
      <Heading as="h1" variant="h5" className="text-xl text-muted-foreground">
        {`${artistName}`}
        {numTracks > 0 &&
          `\u00A0\u00A0•\u00A0\u00A0${releaseType}\u00A0\u00A0•\u00A0\u00A0${numTracks} ${getTracksText(
            numTracks,
          )}\u00A0\u00A0`}
      </Heading>
    </div>
  );
};
