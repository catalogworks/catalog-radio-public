// Components
import { Text } from "@/components/ui/Typography";
import { cn } from "@/utils/tailwind";
import { Check } from "lucide-react";

// Types
import type { Splits } from "@/constants/forms/upload/splits";

const round = (num: number) => Math.round(num * 100) / 100;

type TotalAllocationProps = {
  splits: Splits;
};

export const TotalAllocation = ({ splits }: TotalAllocationProps) => {
  if (!splits) return null;
  const splitTotal = round(
    splits.reduce((acc, { percentage }) => {
      const value =
        percentage === "" || Number.isNaN(Number(percentage))
          ? 0
          : Number.parseFloat(percentage);
      return acc + value;
    }, 0),
  );

  const isError = splitTotal > 100;
  const isComplete = splitTotal === 100;

  return (
    <div className="flex items-center gap-2">
      <Text>Total:</Text>
      <div className="flex items-center gap-1.5">
        {isComplete && (
          <Check className="h-4 w-4 translate-y-[0.5px] text-emerald-500" />
        )}
        <Text className={cn(isError && "text-destructive")}>{splitTotal}%</Text>
      </div>
    </div>
  );
};
