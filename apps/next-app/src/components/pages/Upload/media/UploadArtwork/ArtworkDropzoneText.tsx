// Components
import { Text } from "@/components/ui/Typography";
import { CustomError } from "@/components/CustomError";

// Constants
import {
  MAX_FILE_SIZE_ARWTWORK,
  MAX_IMG_WIDTH,
  MIN_IMG_WIDTH,
} from "@/constants/forms/minMax";

export const ArtworkDropzoneText = ({ error }: { error: string }) => {
  return (
    <div>
      <div className="flex flex-col gap-3">
        <Text className="text-center text-xl">Upload cover artwork</Text>
        <Text variant="textSmall" className="text-center text-muted-foreground">
          Min: {MIN_IMG_WIDTH} x {MIN_IMG_WIDTH}px <br />
          Max: {MAX_IMG_WIDTH} x {MAX_IMG_WIDTH}px, {MAX_FILE_SIZE_ARWTWORK}mb
          (.png, .jpg)
        </Text>
      </div>
      {error && (
        <CustomError
          error={error}
          className="mt-4 flex-col items-center text-center"
        />
      )}
    </div>
  );
};
