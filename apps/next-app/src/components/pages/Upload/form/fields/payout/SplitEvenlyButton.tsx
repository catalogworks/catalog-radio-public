// Components
import { Button } from "@/components/ui/Button";

// Hooks
import { useFormContext } from "react-hook-form";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { RootSplitsFieldName } from "@/types/form";
import type { Split } from "@/constants/forms/upload/splits";

type SplitEvenlyButtonProps = {
  rootFieldName: RootSplitsFieldName;
};

export const SplitEvenlyButton = ({
  rootFieldName,
}: SplitEvenlyButtonProps) => {
  const {
    trigger,
    getValues,
    setValue,
    formState: { isSubmitted },
  } = useFormContext<UploadFormValues>();

  const splits = getValues(rootFieldName as keyof UploadFormValues) as Split[];

  const splitEvenly = () => {
    if (!splits?.length) return;

    const splitsCount = splits.length;
    const baseValue = Math.floor((100 * 100) / splitsCount);
    const remainder = (100 * 100) % splitsCount;

    const splitsWithEvenPercentage = splits.map((split, index) => {
      let value = baseValue;
      // Give all the remainder to the creator (first split)
      if (index === 0) {
        value += remainder;
      }
      // If it's an even split (no remainder), don't show decimal places
      const percentage =
        remainder === 0 ? (value / 100).toString() : (value / 100).toFixed(2);

      return {
        ...split,
        percentage,
      };
    });

    setValue(rootFieldName as keyof UploadFormValues, splitsWithEvenPercentage);

    if (isSubmitted) {
      trigger();
    }
  };

  return (
    <Button
      variant="secondary"
      size="sm"
      type="button"
      onClick={splitEvenly}
      className="ml-auto"
    >
      Split evenly
    </Button>
  );
};
