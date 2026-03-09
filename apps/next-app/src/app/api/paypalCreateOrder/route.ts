// Utils
import { getPayPalAccessToken, PAYPAL_API_URL } from "@/utils/api/paypal";
import { savePayPalOrderMetadata } from "@/utils/paypalRedisOrders";
import { setContext, captureException } from "@sentry/nextjs";

// Types
import { type NextRequest, NextResponse } from "next/server";
import {
  type CreatePayPalOrderRequest,
  type CreatePayPalOrderResponse,
  type CreatePayPalOrderCartItems,
  PayPalPurchaseOrderItemCategory,
} from "@/types/paypal";

const hashAddress = async (address: string) => {
  // Convert the string to a buffer
  const msgBuffer = new TextEncoder().encode(address.toLowerCase());

  // Hash it using SHA-256
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);

  // Convert to hex string and take first 12 characters
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hashHex.slice(0, 12); // Returns 12 character string
};

/**
 * Create a PayPal order
 * @param input CreatePayPalOrderRequest object
 * @returns CreatePayPalOrderResponse object
 */
const createPayPalOrder = async (
  input: CreatePayPalOrderRequest,
): Promise<CreatePayPalOrderResponse> => {
  try {
    const accessToken = await getPayPalAccessToken();
    const url = `${PAYPAL_API_URL}/v2/checkout/orders`;

    // calculate item totals
    let itemTotal = 0;
    let taxTotal = 0;
    const items: CreatePayPalOrderCartItems = [];
    const { cart_items } = input;
    for (const item of cart_items) {
      itemTotal += Number.parseFloat(item.unit_amount.value) * item.quantity;
      if (item.tax) {
        taxTotal += Number.parseFloat(item.tax.value);
      }
      const unitAmountFixed = Number.parseFloat(item.unit_amount.value).toFixed(
        2,
      );
      items.push({
        name: item.name,
        description: item.description,
        quantity: item.quantity,
        unit_amount: {
          currency_code: item.unit_amount.currency_code,
          value: unitAmountFixed.toString(),
        },
        category: PayPalPurchaseOrderItemCategory.DIGITAL_GOODS,
        url: item.url,
        sku: item.sku,
        image_url: item.image_url,
        tax: item.tax,
      });
    }

    const currency_code = cart_items[0].unit_amount.currency_code;
    const itemTotalFixed = itemTotal.toFixed(2);

    if (!input.metadata) {
      throw new Error("Metadata not provided");
    }

    const userId = input.metadata.buyerAddress;

    const common = {
      intent: "CAPTURE",
      purchase_units: [
        {
          items,
          soft_descriptor: "Catalog",
          amount: {
            currency_code,
            value: itemTotalFixed,
            breakdown: {
              item_total: {
                currency_code,
                value: itemTotalFixed,
              },
              tax_total: {
                currency_code,
                value: taxTotal.toFixed(2),
              },
            },
          },
        },
      ],
    };

    // PayPal limits size of customerId, so we hash the userId
    const customerId = await hashAddress(userId);

    const getStoredCredential = (usage: "FIRST" | "SUBSEQUENT") => ({
      payment_initiator: "MERCHANT",
      payment_type: "UNSCHEDULED",
      usage,
    });

    const { paypalCustomerId, paypalVaultId, requestId, savePreferredCard } =
      input;

    const payload = {
      ...common,
      payment_source: {
        card: {
          ...(paypalCustomerId && paypalVaultId
            ? {
                vault_id: paypalVaultId,
                stored_credential: getStoredCredential("SUBSEQUENT"),
              }
            : savePreferredCard
              ? {
                  stored_credential: getStoredCredential("FIRST"),
                  attributes: {
                    vault: { store_in_vault: "ON_SUCCESS" },
                    customer: { id: customerId },
                  },
                }
              : {}),
        },
      },
    };

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": requestId,
      },
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.id) {
      throw new Error("Unexpected API response structure from PayPal");
    }

    // write metadata to redis store
    const redisRes = await savePayPalOrderMetadata(data.id, input.metadata);

    if (!redisRes) {
      throw new Error("Failed to save metadata to Redis");
    }

    return data as CreatePayPalOrderResponse;
  } catch (error) {
    captureException(error);
    throw error;
  }
};

// This route is responsible for creating a PayPal order
export const POST = async (
  req: NextRequest,
): Promise<NextResponse<CreatePayPalOrderResponse>> => {
  const input = await req.json();

  try {
    if (!input.cart_items) {
      throw new Error("Cart items not provided");
    }

    if (!input.metadata) {
      throw new Error("Metadata not provided");
    }

    const res = await createPayPalOrder(input as CreatePayPalOrderRequest);

    if (!res.id) {
      throw new Error(
        "Failed to create PayPal order, order ID returned as null",
      );
    }

    return NextResponse.json(res);
  } catch (error) {
    const e = error as Error;
    setContext("input", input);
    captureException(e);
    console.error("Error creating PayPal order: ", e);
    return new NextResponse(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
