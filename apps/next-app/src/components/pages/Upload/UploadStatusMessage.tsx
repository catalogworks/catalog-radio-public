import { Text } from "@/components/ui/Typography";

type UploadStatusMessageProps = { children: React.ReactNode };

export const UploadStatusMessage = ({ children }: UploadStatusMessageProps) => {
  return (
    <div className="fixed left-1/2 top-[18px] z-50 flex -translate-x-1/2 transform items-center justify-between">
      <Text variant="textSmall" className="inline-flex whitespace-nowrap">
        {children}
      </Text>
    </div>
  );
};
