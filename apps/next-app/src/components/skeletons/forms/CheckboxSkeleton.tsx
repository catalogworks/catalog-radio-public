import { Label } from "@/components/ui/Label";
import { Skeleton } from "@/components/ui/Skeleton";
import { textVariants } from "@/components/ui/Typography";
import { cn } from "@/utils/tailwind";

type CheckboxSkeletonProps = {
  text?: string;
  className?: string;
};

export const CheckboxSkeleton = ({
  text,
  className,
}: CheckboxSkeletonProps) => {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Skeleton className="h-4 w-4 rounded-sm" />
      {text ? (
        <Label
          className={cn(
            textVariants({ variant: "textSmall" }),
            "!font-medium !leading-1.4",
          )}
        >
          {text}
        </Label>
      ) : (
        <Skeleton className="my-1.5 h-3 w-32" />
      )}
    </div>
  );
};
