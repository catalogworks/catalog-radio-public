// Utils
import { Redis } from "@upstash/redis";

// Types
import type { PayPalPurchaseMetadata } from "@/types/paypal";

const PAYPAL_REDIS_ORDERS_HOST = process.env.PAYPAL_REDIS_ORDERS_HOST as string;
const PAYPAL_REDIS_ORDERS_PASSWORD = process.env
  .PAYPAL_REDIS_ORDERS_PASSWORD as string;

const redisInstance = new Redis({
  url: `https://${PAYPAL_REDIS_ORDERS_HOST}`,
  token: PAYPAL_REDIS_ORDERS_PASSWORD,
});

/**
 * Save PayPal order metadata to redis
 * @param orderId string containing the PayPal order ID
 * @param metadata object containing the PayPal order metadata
 * @returns string containing the result of the operation
 */
export const savePayPalOrderMetadata = async (
  orderId: string,
  metadata: PayPalPurchaseMetadata,
) => {
  try {
    const res = await redisInstance.set(orderId, JSON.stringify(metadata), {
      ex: 60 * 60 * 48, // 48 HOURS
    });

    if (!res) {
      throw new Error("Error saving PayPal order metadata");
    }

    return res;
  } catch (error) {
    const e = error as Error;
    console.error("Error saving PayPal order metadata:", e);
    throw new Error("Error saving PayPal order metadata to Redis: ", e);
  }
};
