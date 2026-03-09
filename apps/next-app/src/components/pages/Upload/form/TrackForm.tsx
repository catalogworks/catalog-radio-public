// Components
import { Separator } from "@/components/ui/Separator";
import { Button } from "@/components/ui/Button";
import { ChevronLeft } from "lucide-react";
import { TrackTitleInput } from "./fields/track/TrackTitleInput";
import { TrackArtistsInput } from "./fields/artistInput/TrackArtistsInput";
import { TrackPriceInput } from "./fields/track/TrackPriceInput";
import { TrackTagsInput } from "./fields/track/TrackTagsInput";
import { TrackBpmInput } from "./fields/track/TrackBpmInput";
import { PlayabilitySwitch } from "./fields/track/PlayabilitySwitch";
import { SplitInfo } from "./fields/payout/SplitInfo";

// Hooks
import { useFormContext, useWatch } from "react-hook-form";
import { useEffect } from "react";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { RootTrackFieldName } from "@/types/form";
import { ReleaseView } from "@/types/release";

interface ReleaseTrackProps {
  uuid: string;
  isLabel: boolean;
  releaseView: ReleaseView;
  disabled: boolean;
  setReleaseView: (view: ReleaseView) => void;
  setEditingTrackUuid: React.Dispatch<React.SetStateAction<string>>;
  applyPriceToAllTracks: (price: string) => void;
}

export const TrackForm = ({
  uuid,
  isLabel,
  releaseView,
  disabled,
  setReleaseView,
  setEditingTrackUuid,
  applyPriceToAllTracks,
}: ReleaseTrackProps) => {
  const { control, setValue } = useFormContext<UploadFormValues>();

  const tracks = useWatch({ control, name: "tracks" });
  const track = tracks.find((t) => t.uuid === uuid);
  const trackIndex = tracks.findIndex((t) => t.uuid === track?.uuid);
  const rootTrackField = `tracks.${trackIndex}` as RootTrackFieldName;
  const trackSplits = track?.trackSplits;
  const trackBuyToPlay = useWatch({
    control,
    name: `${rootTrackField}.buyToPlay`,
  });

  // handle track buyToPlay toggles
  // biome-ignore lint/correctness/useExhaustiveDependencies: don't run this on all changes to tracks
  useEffect(() => {
    if (trackBuyToPlay) {
      // if all tracks have buyToPlay on, turn on releaseBuyToPlay
      const allTracksAreBuyToPlay = tracks.every(({ buyToPlay }) => buyToPlay);
      if (allTracksAreBuyToPlay) setValue("releaseBuyToPlay", true);
    } else setValue("releaseBuyToPlay", false); // if a track's buyToPlay is turned off, turn off releaseBuyToPlay
  }, [trackBuyToPlay, setValue]);

  const goBackToReleaseView = () => {
    setReleaseView(ReleaseView.RELEASE);
    setEditingTrackUuid("");
  };

  return (
    <div key={uuid} className="sticky top-30 flex w-full flex-col">
      <Button
        variant="textSecondary"
        onClick={goBackToReleaseView}
        className="mb-6 flex items-center gap-1.5"
        type="button"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to release view
      </Button>
      <div className="flex animate-fade-in flex-col gap-8">
        <TrackTitleInput
          fieldName={`${rootTrackField}.title`}
          disabled={disabled}
        />
        <TrackArtistsInput
          isLabel={isLabel}
          fieldName={`tracks.${trackIndex}.trackArtists`}
          disabled={disabled}
        />
        <TrackPriceInput
          fieldName={`${rootTrackField}.price`}
          disabled={disabled}
          applyPriceToAllTracks={applyPriceToAllTracks}
        />
        <TrackTagsInput
          key={uuid}
          uuid={uuid}
          rootFieldName={`tracks.${trackIndex}`}
          disabled={disabled}
        />
        <TrackBpmInput
          fieldName={`${rootTrackField}.bpm`}
          disabled={disabled}
          className="mt-0"
        />
        <Separator />
        <PlayabilitySwitch
          fieldName={`${rootTrackField}.buyToPlay`}
          disabled={disabled}
        />
        <SplitInfo
          control={control}
          key={`${trackSplits?.length}-${uuid}`}
          isLabel={isLabel}
          releaseView={releaseView}
          trackUuid={uuid}
          rootTrackFieldName={rootTrackField}
          disabled={disabled}
        />
        <Button variant="secondary" onClick={goBackToReleaseView}>
          Back to release view
        </Button>
      </div>
    </div>
  );
};
