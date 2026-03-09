// Hooks
import { useSigningFunction } from "./useSigningFunction";
import { useUser } from "@/store/UserContext";
import { useSendTransaction } from "wagmi";
import { useCallback } from "react";

// Utils
import { isAddress, isHex } from "viem";

// Types
import type { AccessList as WagmiAccessList, Hex, Address } from "viem";
import type { EthWallet } from "@coinflowlabs/react";

// This hook serves as a translation layer between Privy/Wagmi and the expected input for Coinflow's withdraw component
export const useCoinflowWallet = () => {
  const { sendTransactionAsync } = useSendTransaction();

  const { userId: address } = useUser();

  const { isEmbeddedWallet, signingFunction, signingFunctionUntyped } =
    useSigningFunction();

  type CoinflowSendTransactionParam = EthWallet["sendTransaction"];
  type TransactionType = Parameters<CoinflowSendTransactionParam>[0];
  type AccessList = Array<{ address: string; storageKeys: Array<string> }>;
  type AccessListish =
    | AccessList
    | Array<[string, Array<string>]>
    | Record<string, Array<string>>;

  // Convert incoming access list format to Viem/Wagmi format
  function convertToWagmiAccessList(
    accessListish: AccessListish,
  ): WagmiAccessList {
    const convert = (
      address: string,
      storageKeys: string[],
    ): { address: Address; storageKeys: readonly Hex[] } => {
      if (!isAddress(address)) {
        throw new Error(
          `Invalid address: ${address}. Must be a hex string starting with 0x.`,
        );
      }
      const hexStorageKeys = storageKeys.map((key) => {
        if (!isHex(key)) {
          throw new Error(
            `Invalid storage key: ${key}. Must be a hex string starting with 0x.`,
          );
        }
        return key as Hex;
      });
      return { address: address as Address, storageKeys: hexStorageKeys };
    };

    if (Array.isArray(accessListish)) {
      return accessListish.map((item) => {
        if (Array.isArray(item)) {
          const [address, storageKeys] = item;
          return convert(address, storageKeys);
        }
        return convert(item.address, item.storageKeys);
      });
    }
    return Object.entries(accessListish).map(([address, storageKeys]) =>
      convert(address, storageKeys),
    );
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  const sendTransactionWallet = useCallback(
    async (request: TransactionType) => {
      const hash = await sendTransactionAsync({
        to: request.to as `0x${string}`,
        //   from: request.from,
        nonce: request.nonce as number,
        //   gasLimit: request.gasLimit,
        gasPrice: request.gasPrice as bigint,
        data: request.data as `0x${string}`,
        value: request.value as bigint,
        chainId: request.chainId as number,
        type: undefined,
        accessList: convertToWagmiAccessList(
          request.accessList as AccessListish,
        ),
        maxPriorityFeePerGas: request.maxPriorityFeePerGas as bigint,
        maxFeePerGas: request.maxFeePerGas as bigint,
      });
      return { hash: hash as string };
    },
    [],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  const signMessageWallet = useCallback(
    async (message: string) => {
      try {
        console.log("coinflow sign message", message);
        const signedTypeData = JSON.parse(message);
        console.log(message);
        console.log("parsed coinflow signedTypeData", signedTypeData);

        const { types, domain, message: msg, primaryType } = signedTypeData;

        if (!types || !domain || !msg) {
          throw new Error("incomplete EIP-712 data");
        }

        try {
          const res = await signingFunction({
            domain,
            types,
            primaryType: primaryType,
            message: msg,
          });

          return res;
        } catch (e) {
          console.error("sign typed data error", e);
          throw e;
        }
      } catch (e) {
        if (isEmbeddedWallet) {
          // use this format for embedded wallet signing
          return await signingFunctionUntyped({ message }).catch((e) => {
            console.error("sign message async error", e);
            throw e;
          });
        }
        // injected wallet signing
        return await signingFunctionUntyped({ message: message }).catch((e) => {
          console.error("sign message async error", e);
          throw e;
        });
      }
    },
    [signingFunction, signingFunctionUntyped],
  );

  return {
    address,
    signMessage: signMessageWallet,
    sendTransaction: sendTransactionWallet,
  };
};
