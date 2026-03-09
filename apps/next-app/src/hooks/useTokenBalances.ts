// Hooks
import { useBalance, useReadContracts } from "wagmi";
import { useUser } from "@/store/UserContext";

// Utils
import { formatUnits, erc20Abi, type Address } from "viem";
import { getChainIdForEnv } from "@/utils/chains";
import { useEffect, useState } from "react";

// Constants
import { USDC_ADDRESS } from "@/constants/chains";

export const useTokenBalances = () => {
  const [ethBalance, setEthBalance] = useState<number | null>(null);
  const [usdcBalance, setUsdcBalance] = useState<number | null>(null);
  const [ethBalanceError, setEthBalanceError] = useState<Error | null>(null);
  const [usdcBalanceError, setUsdcBalanceError] = useState<Error | null>(null);

  const { user } = useUser();

  const {
    data: ethBalanceData,
    error: ethBalanceErrorData,
    refetch: refetchETHBalance,
  } = useBalance({
    address: user?.id as Address,
    query: { refetchInterval: 15000 },
  });

  const {
    data: usdcData,
    error: usdcBalanceErrorData,
    refetch: refetchUSDCBalance,
  } = useReadContracts({
    contracts: user
      ? [
          {
            address: USDC_ADDRESS,
            abi: erc20Abi,
            functionName: "balanceOf",
            args: [user.id as Address],
            chainId: getChainIdForEnv(),
          },
        ]
      : [],
  });

  useEffect(() => {
    if (user && ethBalanceData) {
      const formattedEthBalance = formatUnits(
        ethBalanceData.value,
        ethBalanceData.decimals,
      );
      setEthBalance(Number(formattedEthBalance));
    } else {
      setEthBalance(null);
    }
    if (ethBalanceErrorData) {
      setEthBalanceError(ethBalanceErrorData);
    } else {
      setEthBalanceError(null);
    }
  }, [user, ethBalanceData, ethBalanceErrorData]);

  useEffect(() => {
    if (user && usdcData?.[0]?.result) {
      const formattedUsdcBalance = formatUnits(usdcData[0].result, 6);
      setUsdcBalance(Number(formattedUsdcBalance));
    } else {
      setUsdcBalance(null);
    }
    if (usdcBalanceErrorData) {
      setUsdcBalanceError(usdcBalanceErrorData);
    } else {
      setUsdcBalanceError(null);
    }
  }, [user, usdcData, usdcBalanceErrorData]);

  return {
    ethBalance,
    usdcBalance,
    ethBalanceError,
    usdcBalanceError,
    refetchETHBalance,
    refetchUSDCBalance,
  };
};
