// Components
import { Separator } from "@/components/ui/Separator";
import { ReleaseTitleInput } from "./fields/release/ReleaseTitleInput";
import { ReleaseArtistsInput } from "./fields/artistInput/ReleaseArtistsInput";
import { ReleaseTypePicker } from "./fields/release/ReleaseTypePicker";
import { ReleasePriceInput } from "./fields/release/ReleasePriceInput";
import { ReleaseGenreInput } from "./fields/release/ReleaseGenreInput";
import { ReleaseLabelInput } from "./fields/release/ReleaseLabelInput";
import { ReleaseDescriptionInput } from "./fields/release/ReleaseDescriptionInput";
import { ReleaseTagsInput } from "./fields/release/ReleaseTagsInput";
import { ReleaseVisibilityPicker } from "./fields/release/ReleaseVisibilityPicker";
import { ReleaseDatePicker } from "./fields/release/ReleaseDatePicker";
import { ReleasePublishStatus } from "./fields/release/ReleasePublishStatus";
import { ReleaseFormButtons } from "./fields/release/ReleaseFormButtons";
import { PlayabilitySwitch } from "./fields/track/PlayabilitySwitch";
import { TrackBpmInput } from "./fields/track/TrackBpmInput";
import { SplitInfo } from "./fields/payout/SplitInfo";

// Hooks
import { useEffect, useMemo, useState } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";

// Utils
import { addDays } from "date-fns";

// Types
import { RELEASE_VISIBILITY, type RELEASE_TYPE } from "@/constants/release";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { ReleaseView } from "@/types/release";

const { PRIVATE, PUBLIC, SCHEDULED } = RELEASE_VISIBILITY;

interface ReleaseFormProps {
  form: UseFormReturn<UploadFormValues>;
  releaseView: ReleaseView;
  creatorHandle: string;
  creatorName: string;
  isLabel: boolean;
  isSubmitting: boolean;
  isUploadingMedia: boolean;
  isReleaseTitleSet: boolean;
  releaseType: RELEASE_TYPE;
  disabled: boolean;
  setUserChangedReleaseType: (value: boolean) => void;
  setIsReleaseTitleSet: React.Dispatch<React.SetStateAction<boolean>>;
}

export const ReleaseForm = ({
  form,
  releaseView,
  creatorHandle,
  creatorName,
  isLabel,
  isSubmitting,
  isUploadingMedia,
  isReleaseTitleSet,
  releaseType,
  disabled,
  setIsReleaseTitleSet,
  setUserChangedReleaseType,
}: ReleaseFormProps) => {
  const { control, setValue } = form;
  const tracks = useWatch({ control, name: "tracks" });
  const releaseArtists = useWatch({ control, name: "releaseArtists" });
  const releaseBuyToPlay = useWatch({ control, name: "releaseBuyToPlay" });
  const releaseVisibility = useWatch({ control, name: "releaseVisibility" });
  const releaseDate = useWatch({ control, name: "releaseDate" });

  const enableSplitInfo =
    tracks.length <= 1 && (isLabel ? (releaseArtists?.length ?? 0) > 0 : true);
  const enableBpmInput = tracks.length === 1;

  // Track manual changes for both date and visibility separately
  const [previousVisibility, setPreviousVisibility] =
    useState<RELEASE_VISIBILITY>();
  const [isDateManuallyChanged, setIsDateManuallyChanged] = useState(false);
  const [isVisibilityManuallyChanged, setIsVisibilityManuallyChanged] =
    useState(false);

  useEffect(() => {
    if (tracks.length === 1 && !isReleaseTitleSet) {
      setValue("releaseTitle", tracks[0].title);
      setIsReleaseTitleSet(true);
    }
  }, [tracks, isReleaseTitleSet, setValue, setIsReleaseTitleSet]);

  // Effect for when date is manually changed - update visibility
  useEffect(() => {
    if (!isDateManuallyChanged) return;

    if (releaseDate) {
      if (releaseDate > new Date()) {
        setValue("releaseVisibility", SCHEDULED);
        setPreviousVisibility(SCHEDULED);
      } else if (releaseDate < new Date()) {
        setValue("releaseVisibility", PUBLIC);
        setPreviousVisibility(PUBLIC);
      }
    }
    setIsDateManuallyChanged(false);
  }, [releaseDate, isDateManuallyChanged, setValue]);

  // When visibility is manually changed - update date
  useEffect(() => {
    if (!isVisibilityManuallyChanged) return;

    if (releaseVisibility !== previousVisibility) {
      if (releaseVisibility === SCHEDULED) {
        setValue("releaseDate", addDays(new Date(), 1));
      } else if ([PUBLIC, PRIVATE].includes(releaseVisibility)) {
        setValue("releaseDate", undefined);
      }

      setPreviousVisibility(releaseVisibility);
    }
    setIsVisibilityManuallyChanged(false);
  }, [
    releaseVisibility,
    previousVisibility,
    isVisibilityManuallyChanged,
    setValue,
  ]);

  // when releaseBuyToPlay changes, update the tracks
  // biome-ignore lint/correctness/useExhaustiveDependencies: don't run this when tracks change
  useEffect(() => {
    if (releaseBuyToPlay) {
      tracks.forEach((_, i) => setValue(`tracks.${i}.buyToPlay`, true));
    }
  }, [releaseBuyToPlay, setValue]);

  const hideTimePicker = useMemo(() => {
    return (
      (releaseVisibility === PUBLIC &&
        new Date(releaseDate as Date).getTime() <
          new Date().setHours(0, 0, 0, 0)) ||
      releaseVisibility === PRIVATE
    );
  }, [releaseVisibility, releaseDate]);

  return (
    <div className="sticky top-30 flex w-full flex-col">
      <div className="flex animate-fade-in flex-col gap-8">
        <ReleaseTitleInput
          control={control}
          disabled={disabled}
          setIsReleaseTitleSet={setIsReleaseTitleSet}
        />
        <ReleaseArtistsInput
          isLabel={isLabel}
          control={control}
          disabled={disabled}
        />
        <div className="flex justify-between gap-6">
          <ReleaseTypePicker
            control={control}
            disabled={disabled}
            numberOfTracks={tracks.length}
            releaseType={releaseType}
            setUserChangedReleaseType={setUserChangedReleaseType}
          />
          <ReleasePriceInput control={control} disabled={disabled} />
        </div>
        <ReleaseGenreInput control={control} disabled={disabled} />
        <ReleaseLabelInput
          creatorName={creatorName}
          isLabel={isLabel}
          control={control}
          disabled={disabled}
        />
        <ReleaseDescriptionInput control={control} disabled={disabled} />
        <ReleaseTagsInput control={control} disabled={disabled} />
        {enableBpmInput && (
          <TrackBpmInput
            fieldName="tracks.0.bpm"
            disabled={disabled}
            className="mt-0"
          />
        )}
        <div className="flex flex-col gap-4">
          <div className="flex justify-between gap-6">
            <ReleaseVisibilityPicker
              isUploadingMedia={isUploadingMedia}
              control={control}
              disabled={disabled}
              onVisibilityManualSelect={() =>
                setIsVisibilityManuallyChanged(true)
              }
            />
            <ReleaseDatePicker
              control={control}
              disabled={disabled}
              hideTime={hideTimePicker}
              showEmptyDate={
                releaseVisibility === PRIVATE && !isDateManuallyChanged
              }
              onDateManualSelect={() => setIsDateManuallyChanged(true)}
            />
          </div>
          {releaseVisibility !== PRIVATE && (
            <ReleasePublishStatus
              releaseVisibility={releaseVisibility}
              releaseDate={releaseDate}
            />
          )}
        </div>
        <Separator />
        <PlayabilitySwitch fieldName="releaseBuyToPlay" disabled={disabled} />
        {enableSplitInfo && (
          <SplitInfo
            key={releaseArtists?.length}
            control={control}
            disabled={disabled}
            releaseView={releaseView}
            isLabel={isLabel}
          />
        )}
      </div>
      <ReleaseFormButtons
        isLabel={isLabel}
        creatorHandle={creatorHandle}
        creatorName={creatorName}
        isSubmitting={isSubmitting}
        isUploadingMedia={isUploadingMedia}
      />
    </div>
  );
};
