// Components
import {
  Credenza,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaBody,
} from "@/components/ui/Credenza";
import { Heading, Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { CustomError } from "@/components/CustomError";

// Utils
import { formatUsd } from "@/utils/strings";

export type SplitsWithdrawCredenzaProps = {
  withdrawAmount?: number;
  isOpen: boolean;
  isProcessing: boolean;
  progress?: number;
  error?: string | null;
  onOpenChange: (isOpen: boolean) => void;
  initiateWithdrawal: () => void;
};

export const SplitsWithdrawCredenza = ({
  isOpen,
  withdrawAmount,
  onOpenChange,
  isProcessing,
  initiateWithdrawal,
  progress,
  error,
}: SplitsWithdrawCredenzaProps) => {
  return (
    <Credenza open={isOpen} onOpenChange={onOpenChange}>
      <CredenzaContent className="min-h-[300px] min-w-[367px]">
        <CredenzaHeader>
          <CredenzaTitle>
            <div className="flex flex-col gap-3">
              <Text className="text-center font-medium">Split balance</Text>
              <Heading variant="h3" className="text-center font-medium">
                {formatUsd(withdrawAmount ?? 0)}
              </Heading>
            </div>
          </CredenzaTitle>
        </CredenzaHeader>
        <CredenzaBody className="flex flex-col items-center gap-4">
          {isProcessing && <Spinner size="2xl" />}

          <div className="flex flex-col gap-3">
            {isProcessing && (
              <Text variant="text">Processing your withdrawal...</Text>
            )}

            {isProcessing && !!progress && (
              <Text
                variant="textSmall"
                className="text-center text-muted-foreground"
              >
                {`Progress: ${progress}%`}
              </Text>
            )}
          </div>

          {error && <CustomError error={error} className="mt-4" />}

          {!isProcessing && (
            <Button
              variant="outline"
              onClick={initiateWithdrawal}
              disabled={!!isProcessing}
            >
              Withdraw
            </Button>
          )}
        </CredenzaBody>
      </CredenzaContent>
    </Credenza>
  );
};
