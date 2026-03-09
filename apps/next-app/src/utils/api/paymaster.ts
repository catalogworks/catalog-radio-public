// Constants
import { BASE_MAINNET_RPC_URL, BASE_SEPOLIA_RPC_URL } from "@/constants/chains";
import { IS_PROD_ENV } from "@/constants/env";
import { base, baseSepolia } from "viem/chains";
import {
  coinbaseSmartWalletMinimalABI,
  coinbaseSmartWalletProxyBytecode,
  coinbaseSmartWalletV1Implementation,
  magicSpendAddress,
  erc1967ProxyImplementationSlot,
} from "@catalogworks/cdk-viem/paymaster";

// Utils
import {
  createBundlerClient,
  createPaymasterClient,
  entryPoint06Address,
} from "viem/account-abstraction";
import { getPublicClient } from "../getPublicClient";
import { decodeAbiParameters, decodeFunctionData, http } from "viem";

// Types
import type { UserOperation } from "viem/account-abstraction";
import type { Address, BlockTag, Hex } from "viem";

const chain = IS_PROD_ENV ? base : baseSepolia;
const rpcUrl = `${IS_PROD_ENV ? BASE_MAINNET_RPC_URL : BASE_SEPOLIA_RPC_URL}/${
  process.env.ALCHEMY_ID
}`;
const publicClient = getPublicClient(chain, rpcUrl);

const paymasterServiceURL =
  chain === base
    ? process.env.PAYMASTER_SERVICE_URL_BASE
    : process.env.PAYMASTER_SERVICE_URL_BASE_SEPOLIA;

export const paymasterClient = createPaymasterClient({
  transport: http(paymasterServiceURL),
});

export const bundlerClient = createBundlerClient({
  chain,
  paymaster: paymasterClient,
  transport: http(paymasterServiceURL),
});

export const willSponsorTx = async ({
  chainId,
  entryPoint,
  userOp,
}: {
  chainId: number;
  entryPoint: string;
  userOp: UserOperation<"0.6">;
}) => {
  // ensure chainId is base or base sepolia
  if (![8453, 84532].includes(chainId)) {
    return false;
  }

  // check entrypoint
  if (entryPoint.toLowerCase() !== entryPoint06Address.toLowerCase()) {
    return false;
  }

  try {
    // check userOp.sender is a proxy with expected coinbase wallet bytecode
    const code = await publicClient.getCode({
      address: userOp.sender,
    });
    if (code !== coinbaseSmartWalletProxyBytecode) {
      return false;
    }

    // ensure userOp.sender proxies to expected wallet implementation
    const walletImplementation = await publicClient.request<{
      Parameters: [Address, Hex, BlockTag];
      ReturnType: Hex;
    }>({
      method: "eth_getStorageAt",
      params: [userOp.sender, erc1967ProxyImplementationSlot, "latest"],
    });

    const implementationAddress = decodeAbiParameters(
      [{ type: "address" }],
      walletImplementation as `0x${string}`, // ensure this is a valid hex string
    )[0];

    if (implementationAddress !== coinbaseSmartWalletV1Implementation) {
      return false;
    }

    // can check for callData here to validate
    const calldata = decodeFunctionData({
      abi: coinbaseSmartWalletMinimalABI,
      data: userOp.callData,
    });

    // check that executeBatch is used
    if (calldata.functionName !== "executeBatch") {
      return false;
    }

    if (!calldata.args || calldata.args.length === 0) {
      return false;
    }

    const calls = calldata.args[0] as {
      target: Address;
      value: bigint;
      data: Hex;
    }[];

    let callsToCheckIndex = 0;
    if (calls.length > 1) {
      // check that the first call is a magic spend call
      if (calls[0].target.toLowerCase() !== magicSpendAddress.toLowerCase()) {
        return false;
      }
      callsToCheckIndex = 1; // skip the first call
    }

    // can check that the call target is to a known address here if needed

    // can also check that the inner calldata matches a supported functionName we intend to sponsor here
    // for now, return true
    return true;
  } catch (error) {
    console.error("Error checking if will sponsor tx:", error);
    return false;
  }
};
