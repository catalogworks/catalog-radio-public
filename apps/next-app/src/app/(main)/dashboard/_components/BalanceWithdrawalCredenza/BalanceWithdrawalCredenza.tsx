// Components
import {
  Credenza,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
} from "@/components/ui/Credenza";
import { CoinflowWithdraw } from "@coinflowlabs/react";
import { BankWithdrawalSelectionView } from "./BankWithdrawalSelectionView";
import { ExchangeWithdrawalSelectionView } from "./ExchangeWithdrawalSelectionView";
import { AddressInputView } from "./AddressInputView";
import { TxStatusView } from "./TxStatusView";
import { ReviewTxView } from "./ReviewTxView";

// Hooks
import { type TxStatus, useTxStatus } from "@/hooks/useTxStatus";
import { useCoinflowWallet } from "@/hooks/useCoinflowWallet";
import { useWaitForJobData } from "@/hooks/useWaitForJobData";
import { useUser } from "@/store/UserContext";
import { useEffect, useState } from "react";

// Utils
import { cn } from "@/utils/tailwind";

// Constants
import { IS_PROD_ENV } from "@/constants/env";
import { WITHDRAWAL_VIEW } from "@/constants/withdraw";
const {
  BANK_WITHDRAWAL,
  EXCHANGE_WITHDRAWAL,
  COINFLOW,
  ADDRESS_INPUT,
  REVIEW_TX,
  TX_STATUS,
} = WITHDRAWAL_VIEW;

// Types
import type { Address, Hex } from "viem";

export type BalanceWithdrawalCredenzaProps = {
  isOpen: boolean;
  withdrawAmount: number;
  onOpenChange: (isOpen: boolean) => void;
  onSuccess: () => void;
};

const getTitle = ({
  view,
  txStatus,
  error,
}: { view: WITHDRAWAL_VIEW; txStatus?: TxStatus; error?: Error }) => {
  switch (view) {
    case BANK_WITHDRAWAL:
    case EXCHANGE_WITHDRAWAL:
    case COINFLOW:
    case ADDRESS_INPUT:
      return "Withdraw earnings";
    case REVIEW_TX:
      return "Review withdrawal details";
    case TX_STATUS:
      if (error || txStatus === "reverted") return "Transfer error";
      switch (txStatus) {
        case "success":
          return "Transfer complete";
        default: // includes "pending" case
          return "Transferring funds";
      }
  }
};

export const BalanceWithdrawalCredenza = ({
  isOpen,
  withdrawAmount,
  onOpenChange,
  onSuccess,
}: BalanceWithdrawalCredenzaProps) => {
  const [view, setView] = useState<WITHDRAWAL_VIEW>(BANK_WITHDRAWAL);
  const [recipient, setRecipient] = useState<Address | undefined>();
  const [jobId, setJobId] = useState("");
  const [txHash, setTxHash] = useState<Hex | undefined>();
  const txStatus = useTxStatus(txHash);

  const { jobData, error } = useWaitForJobData({
    jobId,
    jobType: "WithdrawUSDC",
  });

  const coinflowWallet = useCoinflowWallet();
  const { user } = useUser();

  const reset = () => {
    setView(BANK_WITHDRAWAL);
    setRecipient(undefined);
    setTxHash(undefined);
  };

  // set txHash on job completion
  useEffect(() => {
    if (jobId && jobData) {
      // @ts-ignore — need to add typing to rest API job responses
      setTxHash(jobData.transactionHash);
      setJobId("");
    }
  }, [jobId, jobData]);

  const handleOpenChange = (open: boolean) => {
    if (!open) setTimeout(reset, 200); // Short delay to avoid flicker
    onOpenChange(open);
  };

  const renderView = () => {
    switch (view) {
      case BANK_WITHDRAWAL:
        return <BankWithdrawalSelectionView setView={setView} />;
      case EXCHANGE_WITHDRAWAL:
        return <ExchangeWithdrawalSelectionView setView={setView} />;
      case COINFLOW:
        return (
          <div className="h-full w-full">
            <CoinflowWithdraw
              merchantId="catalog"
              env={IS_PROD_ENV ? "prod" : "sandbox"}
              blockchain="base"
              amount={withdrawAmount}
              wallet={coinflowWallet}
              email={user?.email ?? undefined}
              onSuccess={onSuccess}
            />
          </div>
        );
      case ADDRESS_INPUT:
        return (
          <AddressInputView
            withdrawAmount={withdrawAmount}
            recipient={recipient}
            setRecipient={setRecipient}
            setView={setView}
          />
        );
      case REVIEW_TX:
        return (
          <ReviewTxView
            withdrawAmount={withdrawAmount}
            recipient={recipient as Address}
            setView={setView}
            setJobId={setJobId}
          />
        );
      case TX_STATUS:
        return (
          <TxStatusView
            status={txStatus as TxStatus}
            txHash={txHash}
            recipient={recipient as Address}
            withdrawAmount={withdrawAmount}
          />
        );
    }
  };

  return (
    <Credenza open={isOpen} onOpenChange={handleOpenChange}>
      <CredenzaContent
        className={cn(
          "flex max-h-[75vh] flex-col flex-grow",
          view === WITHDRAWAL_VIEW.COINFLOW && "h-[75vh] sm:w-[420px]",
        )}
      >
        <CredenzaHeader className="flex-shrink-0">
          <CredenzaTitle>{getTitle({ view, txStatus, error })}</CredenzaTitle>
        </CredenzaHeader>
        {renderView()}
      </CredenzaContent>
    </Credenza>
  );
};
