// Components
import {
  CredenzaBody,
  CredenzaClose,
  CredenzaDescription,
  CredenzaFooter,
} from "@/components/ui/Credenza";
import { Text, textVariants } from "@/components/ui/Typography";
import { Spinner } from "@/components/ui/Spinner";
import { Check } from "@/components/icons/misc/Check";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";

// Utils
import { getBasescanUrlForAddress, getBasescanUrlForTx } from "@/utils/links";
import { formatUsd, truncateAddress } from "@/utils/strings";
import { cn } from "@/utils/tailwind";

// Types
import type { TxStatus } from "@/hooks/useTxStatus";
import type { Address, Hex } from "viem";

const getStatusText = (status?: TxStatus) => {
  switch (status) {
    case "success":
      return "You transferred funds successfully";
    case "reverted":
      return "There was an error with your transfer";
    default: // includes "pending" case
      return "Your transfer is in progress";
  }
};

const getIcon = (status: TxStatus) => {
  switch (status) {
    case "success":
      return (
        <Check title="Withdrawal successful" color="var(--palette-success)" />
      );
    case "reverted":
      return (
        <Image
          src="/assets/icons/misc/error.svg"
          alt="Withdrawal error"
          width={24}
          height={24}
        />
      );
    default: // includes "pending" case
      return <Spinner />;
  }
};

type TxStatusViewProps = {
  status: TxStatus;
  txHash?: Hex;
  withdrawAmount: number;
  recipient: Address;
};

export const TxStatusView = ({
  status,
  txHash,
  withdrawAmount,
  recipient,
}: TxStatusViewProps) => {
  const icon = getIcon(status);
  const statusText = getStatusText(status);

  return (
    <>
      <CredenzaBody className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          {icon}
          <CredenzaDescription>{statusText}</CredenzaDescription>
        </div>
        <div className="flex flex-col gap-2 rounded-lg bg-popover px-4 py-3">
          <div className="flex items-center justify-between">
            <Text variant="textSmall">Withdrawal amount</Text>
            <Text variant="textSmall">
              {formatUsd(withdrawAmount).substring(1)} USDC
            </Text>
          </div>
          <div className="flex items-center justify-between">
            <Text variant="textSmall">Recipient address</Text>
            <Link
              href={getBasescanUrlForAddress(recipient)}
              target="_blank"
              className={cn(
                "underline hover:text-primary-hover",
                textVariants({ variant: "textSmall" }),
              )}
            >
              {truncateAddress(recipient)}
            </Link>
          </div>
          {txHash && (
            <Link
              href={getBasescanUrlForTx(txHash)}
              target="_blank"
              className={cn(
                textVariants({ variant: "textSmall" }),
                "underline text-muted-foreground hover:text-primary-hover w-fit",
              )}
            >
              View on Basescan
            </Link>
          )}
        </div>
        {status === "reverted" && (
          <Text>
            Please refresh the page and try again.{" "}
            <Link href="mailto:help@catalog.works" className="underline">
              Contact us if you need assistance
            </Link>
            .
          </Text>
        )}
      </CredenzaBody>
      {status && status !== "pending" && (
        <CredenzaFooter className="flex gap-2">
          <CredenzaClose asChild>
            <Button variant="secondary">Close</Button>
          </CredenzaClose>
        </CredenzaFooter>
      )}
    </>
  );
};
