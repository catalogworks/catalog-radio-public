// Hooks
import { useEffect, useState } from "react";
import { usePublicClient } from "wagmi";

// Types
import type { TransactionReceipt } from "viem";

export type TxStatus = TransactionReceipt["status"] | "pending";

export const useTxStatus = (hash?: `0x${string}`) => {
  const [txStatus, setTxStatus] = useState<TxStatus | undefined>();
  const publicClient = usePublicClient();

  useEffect(() => {
    if (!hash) return setTxStatus(undefined);
    setTxStatus("pending");

    const checkTxStatus = async () => {
      if (!publicClient) return;
      const { status } = await publicClient.waitForTransactionReceipt({ hash });
      setTxStatus(status);
      return status;
    };

    checkTxStatus();
  }, [hash, publicClient]);

  return txStatus;
};
