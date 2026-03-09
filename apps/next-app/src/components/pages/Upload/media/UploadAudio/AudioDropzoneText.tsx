// Components
import { Text } from "@/components/ui/Typography";

// Constants
import { MAX_FILE_SIZE_AUDIO } from "@/constants/forms/minMax";

const AudioDropzoneText = () => {
  return (
    <div className="flex flex-col gap-4">
      <Text variant="textSmall" className="text-muted-foreground text-center">
        Drag and drop to upload .wav, <br />
        .flac, and .aiff files up to {MAX_FILE_SIZE_AUDIO} MB
      </Text>
    </div>
  );
};

export default AudioDropzoneText;
