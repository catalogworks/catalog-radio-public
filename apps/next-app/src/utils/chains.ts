// Constants
import {
  BASE_MAINNET_CHAIN_ID,
  BASE_SEPOLIA_CHAIN_ID,
} from "@/constants/chains";
import { IS_PROD_ENV } from "@/constants/env";
import { base, baseSepolia } from "viem/chains";

export const getChainIdForEnv = () =>
  IS_PROD_ENV ? BASE_MAINNET_CHAIN_ID : BASE_SEPOLIA_CHAIN_ID;

export const getChainForEnv = () => (IS_PROD_ENV ? base : baseSepolia);
