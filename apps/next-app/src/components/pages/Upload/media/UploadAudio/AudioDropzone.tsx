// Components
import AudioDropzoneText from "./AudioDropzoneText";

// Hooks
import { useFormContext, useWatch } from "react-hook-form";
import { useAudioUpload } from "@/hooks/useAudioUpload";
import { useRef, useCallback } from "react";

// Constants
import {
  MAX_COMPILATION_LENGTH,
  MAX_RELEASE_LENGTH,
} from "@/constants/forms/minMax";
import { SUPPORTED_AUDIO_FORMATS_STRING } from "@/constants/forms/upload/upload";
import { RELEASE_TYPE } from "@/constants/release";

// Utils
import { categorizeAudioFiles, generateTracks } from "@/utils/upload";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { UploadProgress } from "@/utils/uploadQueue";
import type { TrackErrorCodes } from "@/hooks/useJobsProgress";
import type { UploadQueue } from "@/utils/uploadQueue";

type AddTracksButtonProps = {
  uploadQueue: UploadQueue;
  disabled: boolean;
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
  setFailedUploads: React.Dispatch<React.SetStateAction<TrackErrorCodes>>;
  setError: React.Dispatch<React.SetStateAction<string>>;
};
const AudioDropzone = ({
  uploadQueue,
  disabled,
  setUploadProgress,
  setFailedUploads,
  setError,
}: AddTracksButtonProps) => {
  const audioFileInputRef = useRef<HTMLInputElement>(null);

  const { control, setValue, getValues } = useFormContext<UploadFormValues>();
  const releaseBuyToPlay = useWatch({ control, name: "releaseBuyToPlay" });

  const { handleAudioFilesUpload } = useAudioUpload({
    setUploadProgress,
    setFailedUploads,
    uploadQueue,
  });

  const handleAudioFiles = useCallback(
    (files: FileList | null) => {
      if (files) {
        setError("");
        setFailedUploads({});
        const allFiles = Array.from(files);

        const { supportedFiles, unsupportedFiles, oversizedFiles } =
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

        setValue("tracks", [...currentTracks, ...newTracks]);
        handleAudioFilesUpload(newTracks, supportedFiles);

        // Handle errors
        const errorMessages: string[] = [];

        if (unsupportedFiles.length)
          errorMessages.push("Some files are in unsupported formats");
        if (oversizedFiles.length)
          errorMessages.push("Some files exceed the size limit");
        if (errorMessages.length) setError(errorMessages.join(". "));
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

  const handleClick = () => {
    audioFileInputRef.current?.click();
  };
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      handleAudioFiles(e.dataTransfer.files);
    },
    [handleAudioFiles],
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => e.preventDefault(),
    [],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) =>
      handleAudioFiles(e.target.files),
    [handleAudioFiles],
  );

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: <explanation>
    <div
      className={`mt-5 w-full h-30 border-2 border-dashed border-border rounded-xl flex flex-col justify-center items-center ${
        disabled
          ? "cursor-not-allowed"
          : "cursor-pointer active:border-border transition-all"
      }`}
      onClick={handleClick}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <input
        ref={audioFileInputRef}
        type="file"
        accept={SUPPORTED_AUDIO_FORMATS_STRING}
        disabled={disabled}
        multiple
        onChange={handleChange}
        className="hidden"
      />
      <AudioDropzoneText />
    </div>
  );
};

export default AudioDropzone;
