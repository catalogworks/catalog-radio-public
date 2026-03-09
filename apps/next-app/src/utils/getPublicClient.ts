// Utils
import { type Chain, createPublicClient, http } from "viem";

export const getPublicClient = (chain: Chain, rpcUrl?: string) =>
  createPublicClient({
    batch: {
      multicall: {
        wait: 5000,
      },
    },
    chain,
    transport: http(rpcUrl),
  });
