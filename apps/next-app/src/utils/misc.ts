// Constants
import { BASE_MAINNET_CHAIN_ID } from "@/constants/chains";
import { USER_REJECTED_TX_CODES } from "@/constants/misc";
import { IS_PROD_ENV } from "@/constants/env";

export const detectRejectedTx = (error: Error) =>
  error.message.includes("User rejected the request") ||
  // @ts-ignore
  USER_REJECTED_TX_CODES.includes(error.cause?.code);

// used to prevent purchasing prod tracks in dev envs
export const isDevPurchaseDisabled = (chainId?: number | null) =>
  !IS_PROD_ENV && chainId === BASE_MAINNET_CHAIN_ID;
