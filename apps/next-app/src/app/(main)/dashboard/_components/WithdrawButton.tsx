"use client";

// Components
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/Tooltip";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { BalanceWithdrawalCredenza } from "./BalanceWithdrawalCredenza/BalanceWithdrawalCredenza";

// Hooks
import { useEffect, useState } from "react";
import { useUser } from "@/store/UserContext";

// Utils
import { revalidatePathname } from "@/actions/cache";
import { SplitsWithdrawCredenza } from "./SplitsWithdrawCredenza";
import { withdrawSplits } from "@/actions/withdrawSplits";
import { streamJobProgress } from "@/utils/streamJobProgress";
import { formatUsd } from "@/utils/strings";

// Constants
import {
  MIN_BANK_WITHDRAW_AMOUNT,
  MIN_SPLIT_WITHDRAW_AMOUNT,
} from "@/constants/withdraw";

// Types
import type { Address } from "viem";

type WithdrawProps = {
  disabled: boolean;
  onClick?: () => void;
};

const Withdraw = ({ disabled, onClick }: WithdrawProps) => (
  <Button variant="outline" size="sm" disabled={disabled} onClick={onClick}>
    Withdraw
  </Button>
);

export interface WithdrawButtonProps {
  disabled: boolean;
  usdcBalance: number | null;
  splitsBalance: number | null;
  splitAddressesWithBalances?: Address[];
}

export const WithdrawButton = ({
  disabled,
  usdcBalance,
  splitsBalance,
  splitAddressesWithBalances,
}: WithdrawButtonProps) => {
  const [isBalanceWithdrawalOpen, setIsBalanceWithdrawalOpen] = useState(false);
  const [isSplitsWithdrawalOpen, setIsSplitsWithdrawalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [splitsWithdrawJobId, setSplitsWithdrawJobId] = useState<string | null>(
    null,
  );
  const [jobProgress, setJobProgress] = useState<number>(0);
  const [jobError, setJobError] = useState<string | null>(null);
  const { jwt, userId } = useUser();

  useEffect(() => {
    if (splitsWithdrawJobId) {
      const progressStream = streamJobProgress(
        splitsWithdrawJobId,
        "DistributeSplits",
      );

      progressStream
        .onProgress((progress) => setJobProgress(progress))
        .onComplete((isCompleted) => {
          if (isCompleted) {
            setIsProcessing(false);
            handleSplitsSuccess();
          }
        })
        .onError((error) => {
          setJobError(error);
          setIsProcessing(false);
        })
        .start();
    }
  }, [splitsWithdrawJobId]);

  const handleWithdrawClick = () => {
    if (splitsBalance && splitsBalance >= MIN_SPLIT_WITHDRAW_AMOUNT) {
      setIsSplitsWithdrawalOpen(true);
    } else {
      setIsBalanceWithdrawalOpen(true);
    }
  };

  const handleSplitsSuccess = () => {
    revalidatePathname("/dashboard");
    setIsSplitsWithdrawalOpen(false);
    setIsBalanceWithdrawalOpen(true);
  };

  const handleCoinflowSuccess = () => {
    revalidatePathname("/dashboard");
    setIsBalanceWithdrawalOpen(false);
  };

  const handleSplitsWithdraw = async () => {
    setIsProcessing(true);
    setJobProgress(0);
    setJobError(null);

    try {
      if (!userId) throw new Error("User ID is required");
      const jobId = await withdrawSplits(
        userId,
        jwt,
        splitAddressesWithBalances ?? [],
      );
      setSplitsWithdrawJobId(jobId);
    } catch (error) {
      console.error("Error withdrawing splits", error);
      setIsProcessing(false);
      setJobError("Failed to withdraw splits");
    }
  };

  return (
    <>
      {disabled ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <Withdraw disabled />
              </div>
            </TooltipTrigger>
            <TooltipContent className="px-3 py-2">
              <Text className="text-sm">
                {formatUsd(MIN_BANK_WITHDRAW_AMOUNT)} minimum balance required to
                withdraw
              </Text>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        <Withdraw disabled={disabled} onClick={handleWithdrawClick} />
      )}
      <BalanceWithdrawalCredenza
        withdrawAmount={usdcBalance ?? 0}
        isOpen={isBalanceWithdrawalOpen}
        onOpenChange={setIsBalanceWithdrawalOpen}
        onSuccess={handleCoinflowSuccess}
      />
      <SplitsWithdrawCredenza
        withdrawAmount={splitsBalance ?? 0}
        isOpen={isSplitsWithdrawalOpen}
        isProcessing={isProcessing}
        progress={jobProgress}
        error={jobError}
        onOpenChange={setIsSplitsWithdrawalOpen}
        initiateWithdrawal={handleSplitsWithdraw}
      />
    </>
  );
};
