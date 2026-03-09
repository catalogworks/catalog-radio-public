// Components
import { Separator } from "@/components/ui/Separator";
import { Skeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Typography";

// Utils
import { cn } from "@/utils/tailwind";

type HeadersProps = { text?: string; dim?: boolean };

export const Headers = ({ text, dim = false }: HeadersProps) => {
  return (
    <div className="flex items-center gap-4">
      {text ? (
        <Text className={cn(dim && "text-muted-foreground", "select-none")}>
          {text}
        </Text>
      ) : (
        <Skeleton className="my-1.5 h-4 w-10" />
      )}
      <Separator className="flex-1" />
    </div>
  );
};
