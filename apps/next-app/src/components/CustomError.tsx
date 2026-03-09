// Components
import { Text } from "@/components/ui/Typography";
import Image from "next/image";

// Utils
import { cn } from "@/utils/tailwind";

type CustomErrorProps = { error: string; className?: string };

export const CustomError = ({ error, className }: CustomErrorProps) => {
  return (
    <div className={cn("flex w-full items-start gap-1", className)}>
      <Image
        src="/assets/icons/misc/error.svg"
        alt="Error"
        width={24}
        height={24}
      />
      <Text
        variant="caption"
        className="mt-0.5 overflow-auto whitespace-pre-wrap break-words text-destructive"
      >
        {error}
      </Text>
    </div>
  );
};
