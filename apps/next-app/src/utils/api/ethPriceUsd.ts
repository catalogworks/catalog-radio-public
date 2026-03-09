"use server";
import "server-only";

// Utils
import { createPublicClient, http, formatEther, parseEther } from "viem";
import { captureException } from "@sentry/nextjs";

// Constants
import { UNISWAP_V3_POOL_ABI } from "@/constants/abi/uniV3PoolAbi";
import { COSIGN_COST_ETH } from "@/constants/misc";
import { mainnet } from "viem/chains";

const COINBASE_API_URL =
  "https://api.coinbase.com/v2/exchange-rates?currency=ETH";
const COSIGN_PRICE = parseEther(`${COSIGN_COST_ETH}`);
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

const sleep = async (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

const fetchWithRetry = async (
  url: string,
  options: RequestInit = {},
  retries = MAX_RETRIES,
): Promise<Response> => {
  try {
    const response = await fetch(url, options);
    if (response.status === 429 && retries > 0) {
      console.warn(`Rate limited by ${url}. Retrying in ${RETRY_DELAY}ms...`);
      await sleep(RETRY_DELAY);
      return fetchWithRetry(url, options, retries - 1);
    }
    return response;
  } catch (error) {
    if (retries > 0) {
      console.warn(
        `Failed to fetch from ${url}. Retrying in ${RETRY_DELAY}ms...`,
      );
      await sleep(RETRY_DELAY);
      return fetchWithRetry(url, options, retries - 1);
    }
    throw error;
  }
};

interface CoinbaseApiResponse {
  data: {
    currency: string;
    rates: { [key: string]: string };
  };
}

const getEthPriceUsd = async (): Promise<number> => {
  try {
    const response = await fetchWithRetry(COINBASE_API_URL);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: CoinbaseApiResponse = await response.json();

    if (!data.data?.rates?.USD) {
      throw new Error("Unexpected API response structure from Coinbase");
    }

    const usdRate = Number.parseFloat(data.data.rates.USD);

    if (Number.isNaN(usdRate)) {
      throw new Error("Invalid USD rate from Coinbase");
    }

    return usdRate;
  } catch (error) {
    throw new Error(
      `Failed to fetch ETH price from Coinbase: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
};

/**
 * Fetches the current price of 1 cosign in USD. Defaults to returning the price in cents. Provides fallback to Uniswap V3 if Coinbase API fails.
 * @param returnCents boolean to return the price in cents (defaults to false)
 * @returns price of 1 cosign in USD
 */
export const getCosignPriceUsd = async (
  returnCents = false,
): Promise<number> => {
  try {
    let ethPriceUsd: number;

    try {
      ethPriceUsd = await getEthPriceUsd();
    } catch (coinbaseError) {
      console.warn(
        "Failed to fetch from Coinbase, falling back to Uniswap V3:",
        coinbaseError,
      );
      ethPriceUsd = await getEthPriceUsdUniswapV3();
    }

    const cosignPriceEth = Number.parseFloat(formatEther(COSIGN_PRICE));
    const cosignPriceUsd = ethPriceUsd * cosignPriceEth;

    if (!returnCents) return cosignPriceUsd;

    return Math.ceil(cosignPriceUsd * 100); // round upward to the nearest cent
  } catch (error) {
    captureException(error);
    throw new Error(
      `Failed to fetch cosign price in USD: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
};

const UNISWAP_V3_POOL_ADDRESS = "0x88e6A0c2dDD26FEEb64F039a2c41296FcB3f5640"; // Uniswap V3 USDC/ETH pool contract address
const publicClient = createPublicClient({ chain: mainnet, transport: http() }); // Use default RPC

/**
 * Get the current ETH price in USD from Uniswap V3 USDC/ETH pool on mainnet
 * @returns {Promise<number>} the current ETH price in USD from Uniswap V3 USDC/ETH pool on mainnet
 */
const getEthPriceUsdUniswapV3 = async (): Promise<number> => {
  try {
    const [, tick] = await publicClient.readContract({
      address: UNISWAP_V3_POOL_ADDRESS,
      abi: UNISWAP_V3_POOL_ABI,
      functionName: "slot0",
    });

    const usdcPerEthPrice = 1.0001 ** tick; // price of 1 microUSDC in wei
    const ethPriceInUsd = 1 / (usdcPerEthPrice * 1e-12); // price of 1 ETH in USD

    if (Number.isNaN(ethPriceInUsd) || ethPriceInUsd === 0) {
      throw new Error("Invalid price calculation from Uniswap V3");
    }

    return ethPriceInUsd;
  } catch (error) {
    throw new Error(
      `Failed to fetch ETH price from Uniswap V3: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
};
