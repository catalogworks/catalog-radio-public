// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { getPublicClient } from "./getPublicClient";

// Constants
import {
  BASE_MAINNET_RPC_URL,
  BASE_SEPOLIA_RPC_URL,
  USDC_ADDRESS,
} from "@/constants/chains";
import { base, baseSepolia } from "viem/chains";
import { IS_PROD_ENV } from "@/constants/env";
import { type Address, erc20Abi } from "viem";

const chain = IS_PROD_ENV ? base : baseSepolia;
const rpcUrl = `${IS_PROD_ENV ? BASE_MAINNET_RPC_URL : BASE_SEPOLIA_RPC_URL}/${
  process.env.ALCHEMY_ID
}`;
const publicClient = getPublicClient(chain, rpcUrl);

export const fetchUSDCBalanceForUser = async (
  address: string | Address,
): Promise<number> => {
  try {
    const bal = await publicClient.readContract({
      address: USDC_ADDRESS,
      functionName: "balanceOf",
      abi: erc20Abi,
      args: [address as Address],
    });

    const formattedBalance = Number(bal) / 1e6;

    return formattedBalance;
  } catch (error) {
    setContext("userId", { address });
    captureException(error);
    throw error;
  }
};
