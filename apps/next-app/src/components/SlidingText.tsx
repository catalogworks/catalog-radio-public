import { cn } from "@/utils/tailwind";
import { Text } from "@/components/ui/Typography";

interface SlidingTextProps {
  topText: string;
  bottomText: string;
  showBottom: boolean;
  topClassName?: string;
  bottomClassName?: string;
  containerClassName?: string;
}

export const SlidingText: React.FC<SlidingTextProps> = ({
  topText,
  bottomText,
  showBottom,
  topClassName,
  bottomClassName,
  containerClassName,
}) => {
  return (
    <div className={cn("relative h-6 overflow-hidden", containerClassName)}>
      <div
        className={cn(
          "absolute inset-0 transition-all duration-300 ease-in-out",
          showBottom
            ? "-translate-y-full opacity-0"
            : "translate-y-0 opacity-100",
        )}
      >
        <Text variant="textSmall" className={topClassName}>
          {topText}
        </Text>
      </div>
      <div
        className={cn(
          "absolute inset-0 transition-all duration-300 ease-in-out",
          showBottom
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0",
        )}
      >
        <Text variant="textSmall" className={bottomClassName}>
          {bottomText}
        </Text>
      </div>
    </div>
  );
};
