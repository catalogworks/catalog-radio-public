// Components
import { Text } from "@/components/ui/Typography";
import Image from "next/image";

// Utils
import { format } from "date-fns";

// Constants
import { RELEASE_VISIBILITY } from "@/constants/release";

interface ReleasePublishStatusProps {
  releaseVisibility: RELEASE_VISIBILITY;
  releaseDate?: Date;
}

export const ReleasePublishStatus = ({
  releaseVisibility,
  releaseDate,
}: ReleasePublishStatusProps) => {
  const { PUBLIC, SCHEDULED } = RELEASE_VISIBILITY;

  const formattedHour =
    releaseDate && format(releaseDate || new Date(), "h:mma").toLowerCase();

  return (
    <div className="flex items-center justify-start gap-2">
      <Image
        src="/assets/icons/misc/info.svg"
        alt="Public"
        width={16}
        height={16}
      />

      <Text variant="textSmall">
        {releaseVisibility === PUBLIC &&
          "This release will be immediately available for purchase"}
        {releaseVisibility === SCHEDULED &&
          releaseDate &&
          formattedHour &&
          `This release will become public at ${formattedHour} on ${format(
            releaseDate,
            "MMM d, yyyy",
          )}`}
      </Text>
    </div>
  );
};
