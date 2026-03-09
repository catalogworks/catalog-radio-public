// Hooks
import { useSignTypedData, useSignMessage } from "wagmi";
import { usePrivyLogin } from "./usePrivyLogin";
import { type SignTypedDataParams, usePrivy } from "@privy-io/react-auth";

// Type
import type {
  SignTypedDataMutateAsync,
  SignMessageMutateAsync,
} from "wagmi/query";

/**
 * Hook for collecting signatures from the confirmation page
 **/
export const useSigningFunction = () => {
  const {
    signTypedData: embeddedSignMessage,
    signMessage: embeddedSignUntypedMessage,
  } = usePrivy();
  const { signTypedDataAsync: walletSignMessage } = useSignTypedData();
  const { signMessageAsync: walletSignMessageUntyped } = useSignMessage();
  const { isEmbeddedWallet } = usePrivyLogin();

  const adaptedEmbeddedSignTyped = async (
    params: SignTypedDataParams,
  ): Promise<string> => {
    const response = await embeddedSignMessage(params, {});
    return response.signature;
  };

  const adaptedEmbeddedSignUntyped = async (params: {
    message: string;
  }): Promise<string> => {
    const response = await embeddedSignUntypedMessage(params, {});
    return response.signature;
  };

  const signingFunction = isEmbeddedWallet
    ? adaptedEmbeddedSignTyped
    : walletSignMessage;
  const signingFunctionUntyped = isEmbeddedWallet
    ? adaptedEmbeddedSignUntyped
    : walletSignMessageUntyped;
  return {
    isEmbeddedWallet,
    signingFunction: signingFunction as SignTypedDataMutateAsync<unknown>,
    signingFunctionUntyped:
      signingFunctionUntyped as SignMessageMutateAsync<unknown>,
  };
};
