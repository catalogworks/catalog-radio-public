import { Text } from "@/components/ui/Typography";

type RecordInfoProps = {
  title: string;
  artists: string;
};

export const RecordInfo = ({ title, artists }: RecordInfoProps) => (
  <div className="flex min-w-0 flex-1 flex-col">
    <Text className="truncate">{title}</Text>
    <Text
      variant="textSmall"
      className="truncate text-[var(--palette-muted-foreground)]"
    >
      {artists}
    </Text>
  </div>
);
