// Constants
import { addresses } from "@catalogworks/cdk-viem/addresses";
import { IS_PROD_ENV } from "./env";

// Chains
export const BASE_MAINNET_CHAIN_ID = 8453;
export const BASE_SEPOLIA_CHAIN_ID = 84532;

export const BASE_MAINNET_RPC_URL = "https://base-mainnet.g.alchemy.com/v2";
export const BASE_SEPOLIA_RPC_URL = "https://base-sepolia.g.alchemy.com/v2";

// USDC
const BASE_MAINNET_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const BASE_SEPOLIA_USDC_ADDRESS = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
export const USDC_ADDRESS = IS_PROD_ENV
  ? BASE_MAINNET_USDC_ADDRESS
  : BASE_SEPOLIA_USDC_ADDRESS;

const chainName = IS_PROD_ENV ? "base" : "base_sepolia";
export const USDC_PRICE_CONTROLLER_ADDRESS =
  addresses[chainName].usdcFixedPriceController;
