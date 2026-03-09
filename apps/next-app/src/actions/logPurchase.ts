"use server";

// Utils
import { getPool } from "@/utils/db/pool";
import { validateJWT } from "@/utils/validateJWT";
import { getChainIdForEnv } from "@/utils/chains";
import { createHash } from "node:crypto";
import { v5 as uuidv5 } from "uuid";

// Types
import type { Address } from "viem";

const generateUUID = (checkoutData: {
  track_id: string | null;
  release_id: string | null;
  listed_price: number | null;
  buyer_id: Address;
  purchased_at: string;
}): string => {
  const hashInput = JSON.stringify(checkoutData);
  const sha256Hash = createHash("sha256").update(hashInput).digest("hex");
  return uuidv5(sha256Hash, uuidv5.URL);
};

export const logPurchase = async ({
  track_id,
  release_id,
  purchase_price,
  listed_price,
  purchase_method,
  buyer_id,
  creator_id,
  paypal_order_id,
  transaction_hash,
  jwt,
  paypal_payment_country_code,
  required_fee_slippage,
}: {
  track_id: string | null;
  release_id: string | null;
  purchase_price: number | null;
  listed_price: number | null;
  purchase_method: "Credit/Debit Card" | "USDC" | "PayPal" | "Apple Pay";
  buyer_id: Address;
  creator_id: Address;
  jwt: string;
  paypal_order_id?: string;
  transaction_hash?: string;
  paypal_payment_country_code?: string;
  required_fee_slippage?: boolean;
}) => {
  const validation = validateJWT(buyer_id, jwt);
  if (!validation.success) {
    return validation;
  }
  const status = purchase_method === "USDC" ? "confirmed" : "inflight";
  const requiredFeeSlippage =
    purchase_method === "USDC" ? false : required_fee_slippage;

  const checkoutData = {
    track_id,
    release_id,
    listed_price,
    buyer_id,
    purchased_at: new Date().toISOString(),
  };

  const uuid = generateUUID(checkoutData);

  try {
    const pool = getPool();
    await pool.query(
      `INSERT INTO purchases (
      track_id,
      release_id,
      purchase_price,
      purchase_method,
      buyer_id,
      creator_id,
      status,
      chain_id,
      purchased_at,
      paypal_order_id,
      transaction_hash,
      id,
      listed_price,
      paypal_payment_country_code,
      required_fee_slippage
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING *`,
      [
        track_id,
        release_id,
        purchase_price,
        purchase_method,
        buyer_id,
        creator_id,
        status,
        getChainIdForEnv(),
        checkoutData.purchased_at,
        paypal_order_id,
        transaction_hash,
        uuid,
        listed_price,
        paypal_payment_country_code,
        requiredFeeSlippage,
      ],
    );

    return {
      success: true,
    };
  } catch (e) {
    console.log("error logging purchase");
    console.log(e);
    return {
      success: false,
      error: "Failed to log purchase",
    };
  }
};
