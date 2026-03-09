// Components
import { Button } from "@/components/ui/Button";

// Hooks
import { useFormContext, useWatch } from "react-hook-form";
import { useAudioUpload } from "@/hooks/useAudioUpload";
import { useCallback, useRef } from "react";

// Utils
import { categorizeAudioFiles, generateTracks } from "@/utils/upload";

// Constants
import { SUPPORTED_AUDIO_FORMATS_STRING } from "@/constants/forms/upload/upload";
import {
  MAX_COMPILATION_LENGTH,
  MAX_RELEASE_LENGTH,
} from "@/constants/forms/minMax";
import { RELEASE_TYPE } from "@/constants/release";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { UploadProgress } from "@/utils/uploadQueue";
import type { TrackErrorCodes } from "@/hooks/useJobsProgress";
import type { UploadQueue } from "@/utils/uploadQueue";

type AddTracksButtonProps = {
  disabled: boolean;
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
  setFailedUploads: React.Dispatch<React.SetStateAction<TrackErrorCodes>>;
  setError: React.Dispatch<React.SetStateAction<string>>;
  uploadQueue: UploadQueue;
};
const AddTracksButton = ({
  uploadQueue,
  disabled,
  setUploadProgress,
  setFailedUploads,
  setError,
}: AddTracksButtonProps) => {
  const audioFileInputRef = useRef<HTMLInputElement>(null);

  const { handleAudioFilesUpload } = useAudioUpload({
    setUploadProgress,
    setFailedUploads,
    uploadQueue,
  });
  const { control, getValues, setValue } = useFormContext<UploadFormValues>();
  const releaseBuyToPlay = useWatch({ control, name: "releaseBuyToPlay" });

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files) {
        setError("");
        setFailedUploads({});
        const allFiles = Array.from(event.target.files);

        const { supportedFiles, oversizedFiles } =
          categorizeAudioFiles(allFiles);

        // Continue processing only valid files
        const currentTracks = getValues("tracks");
        const currentNumTracks = currentTracks.length;
        const releaseType = getValues("releaseType");
        const isCompilation = releaseType === RELEASE_TYPE.COMPILATION;
        const maxLength = isCompilation
          ? MAX_COMPILATION_LENGTH
          : MAX_RELEASE_LENGTH;
        const availableTrackSlots = maxLength - currentNumTracks;

        if (supportedFiles.length > availableTrackSlots) {
          setError("Releases have a 30 track maximum");
          supportedFiles.splice(availableTrackSlots);
        }

        const newTracks = generateTracks(
          currentNumTracks,
          supportedFiles,
          releaseBuyToPlay,
        );
        const updatedTracks = [...currentTracks, ...newTracks];
        setValue("tracks", updatedTracks);

        handleAudioFilesUpload(newTracks, supportedFiles);

        // Handle errors
        if (oversizedFiles.length) setError("Some files exceed the size limit");
      }
    },
    [
      releaseBuyToPlay,
      setValue,
      getValues,
      handleAudioFilesUpload,
      setError,
      setFailedUploads,
    ],
  );
  return (
    <>
      <input
        ref={audioFileInputRef}
        type="file"
        accept={SUPPORTED_AUDIO_FORMATS_STRING}
        disabled={disabled}
        multiple
        onChange={handleChange}
        className="hidden"
      />
      <Button
        type="button"
        variant="secondary"
        disabled={disabled}
        onClick={() => audioFileInputRef.current?.click()}
      >
        Add tracks +
      </Button>
    </>
  );
};

export default AddTracksButton;
