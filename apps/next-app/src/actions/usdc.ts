// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { getChainForEnv } from "@/utils/chains";
import { generateUUID } from "@/utils/id";

// Constants
import {
  USDC_ADDRESS,
  USDC_PRICE_CONTROLLER_ADDRESS,
} from "@/constants/chains";
import { usdcAbi } from "@/constants/abi/usdcAbi";
import { maxUint256 } from "viem";

// Types
import type { Address, Hex, PublicClient, WalletClient } from "viem";
import type { ChainId } from "@0xsplits/splits-sdk/constants";

export const checkUsdcAllowance = async (
  walletClient: WalletClient,
  publicClient: PublicClient,
  buyer: Address,
  cost: bigint,
) => {
  // Check current USDC allowance for our USDCFixedPricedController
  const currentAllowance = await publicClient.readContract({
    address: USDC_ADDRESS,
    abi: usdcAbi,
    functionName: "allowance",
    args: [buyer, USDC_PRICE_CONTROLLER_ADDRESS],
  });

  // Approve USDC for the USDCFixedPricedController if allowance < cost
  if (currentAllowance < cost) {
    try {
      await approveUsdcPriceController(buyer, publicClient, walletClient);
    } catch (error) {
      console.error(
        "Error approving USDC for USDCFixedPricedController",
        error,
      );
      throw error;
    }
  }
};

const approveUsdcPriceController = async (
  account: Address,
  publicClient: PublicClient,
  wallet: WalletClient,
) => {
  try {
    const txHash = await wallet.writeContract({
      address: USDC_ADDRESS,
      account,
      abi: usdcAbi,
      functionName: "approve",
      chain: getChainForEnv(),
      args: [USDC_PRICE_CONTROLLER_ADDRESS, maxUint256],
    });

    await publicClient.waitForTransactionReceipt({ hash: txHash });
    return txHash;
  } catch (error) {
    console.error("Error approving USDC for USDCFixedPricedController", {
      error,
    });
    setContext("approveUsdcPriceController args", {
      userId: account,
      maxUint256,
    });
    captureException(error);
    throw error;
  }
};

type AuthorizedUsdcTransferMessage = {
  from: Address;
  to: Address;
  value: bigint;
  validBefore: bigint;
  validAfter: bigint;
  nonce: Hex;
};

// creates a REST API job that withdraws USDC to an address on behalf of the user
export const withdrawUsdc = async (
  message: AuthorizedUsdcTransferMessage,
  signature: Hex,
  chainId: ChainId,
  jwt: string,
) => {
  const { to, value, validAfter, validBefore, nonce } = message;

  const body = new FormData();
  body.append("recipient", to);
  body.append("value", value.toString());
  body.append("validAfter", validAfter.toString());
  body.append("validBefore", validBefore.toString());
  body.append("nonce", nonce);
  body.append("signature", signature);
  body.append("chainId", chainId.toString());
  body.append("uuid", generateUUID());

  try {
    const res = await fetch(`${process.env.REST_API_URL}/api/v2/withdrawUSDC`, {
      method: "POST",
      headers: { Authorization: `Bearer ${jwt}` },
      body,
    });

    if (!res.ok) throw new Error("Failed to submit USDC withdrawal job");
    const { jobId } = await res.json();

    return jobId;
  } catch (error) {
    console.error("Error submitting USDC withdrawal job: ", error);
    setContext("withdrawUsdc() args", { ...message, signature, chainId });
    captureException(error);
    throw error;
  }
};
