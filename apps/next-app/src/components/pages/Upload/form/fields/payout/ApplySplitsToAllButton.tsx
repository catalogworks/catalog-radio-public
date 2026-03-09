// Components
import { Button } from "@/components/ui/Button";
import { Check } from "lucide-react";

// Hooks
import { useFormContext } from "react-hook-form";
import { useState } from "react";
import { useUser } from "@/store/UserContext";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { RootSplitsFieldName } from "@/types/form";
import type { Split } from "@/constants/forms/upload/splits";

type ApplySplitsToAllButtonProps = {
  rootFieldName: RootSplitsFieldName;
};

export const ApplySplitsToAll = ({
  rootFieldName,
}: ApplySplitsToAllButtonProps) => {
  const { userId } = useUser();
  const { getValues, setValue } = useFormContext<UploadFormValues>();
  const [applyButtonPressed, setApplyButtonPressed] = useState(false);

  const applySplitsToAll = () => {
    const tracks = getValues("tracks");
    const splits = getValues(
      rootFieldName as keyof UploadFormValues,
    ) as Split[];
    const creatorSplit = splits.find((x) => x.id === userId);
    if (!creatorSplit) {
      // show error
      return;
    }
    const creatorPercentage = Number.parseFloat(creatorSplit.percentage);
    const remainingAllocation = 100 - creatorPercentage;

    const allocateTrack = (splitKey: keyof UploadFormValues) => {
      const trackSplits = (getValues(splitKey) || []) as Split[];
      if (trackSplits.length === 1) {
        // in this case we are copying the split in the current track over to each
        // other track, verbatim
        for (let i = 0; i < splits.length; i++) {
          const key = `${splitKey}.${i}` as `${RootSplitsFieldName}.${number}`;
          setValue(key, splits[i]);
        }
        return;
      }
      const nonLabelRecipientCount = trackSplits.filter(
        (x) => x.id !== userId,
      ).length;

      if (nonLabelRecipientCount == 0) {
        // protect against division by zero
        // note: this case should be handled in the verbatim split copy guard above
        return;
      }
      const allocation = remainingAllocation / nonLabelRecipientCount;
      for (let i = 0; i < trackSplits.length; i++) {
        const split = trackSplits[i];
        const percentageKey =
          `${splitKey}.${i}.percentage` as keyof UploadFormValues;
        const percentage =
          split.id === userId
            ? creatorPercentage.toString()
            : allocation.toString();
        setValue(percentageKey, percentage);
      }
    };

    // for each track, split remaining allocation evenly among other recipients
    for (let i = 0; i < tracks.length; i++) {
      const splitKey = `tracks.${i}.trackSplits` as keyof UploadFormValues;
      if (splitKey !== rootFieldName) {
        allocateTrack(splitKey);
      }
    }
    setApplyButtonPressed(true);
    setTimeout(() => {
      setApplyButtonPressed(false);
    }, 2000);
  };

  if (applyButtonPressed) {
    return (
      <div className="flex items-center">
        <Button
          variant="secondary"
          size="sm"
          className="whitespace-nowrap text-muted-foreground"
          disabled
        >
          <Check className="h-4 w-4 pr-2" color="#6CB587" />
          Applied to all
        </Button>
      </div>
    );
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      type="button"
      onClick={applySplitsToAll}
      className="w-fit self-start"
    >
      Apply split to all tracks
    </Button>
  );
};
