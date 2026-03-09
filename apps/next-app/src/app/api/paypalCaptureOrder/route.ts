// Utils
import { getPayPalAccessToken, PAYPAL_API_URL } from "@/utils/api/paypal";
import { setContext, captureException } from "@sentry/nextjs";

// Types
import { type NextRequest, NextResponse } from "next/server";
import type { PayPalCaptureOrderResponse } from "@/types/paypal";

/**
 * Capture a PayPal order by Id (payment completed)
 * @param orderId string containing the PayPal order ID
 * @returns PayPalCaptureOrderResponse object
 */
const capturePayPalOrder = async (
  orderId: string,
  requestId: string,
): Promise<PayPalCaptureOrderResponse> => {
  try {
    const accessToken = await getPayPalAccessToken();
    const url = `${PAYPAL_API_URL}/v2/checkout/orders/${orderId}/capture`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": requestId,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const json = await response.json();
    return json;
  } catch (error) {
    setContext("orderId", { orderId });
    captureException(error);
    throw error;
  }
};

// This route is responsible for capturing a PayPal order
export const POST = async (
  req: NextRequest,
): Promise<NextResponse<PayPalCaptureOrderResponse>> => {
  try {
    const { orderId, requestId } = await req.json();

    if (!orderId) {
      throw new Error("No order ID provided");
    }

    const response = await capturePayPalOrder(orderId, requestId);

    return NextResponse.json(response);
  } catch (error) {
    const e = error as Error;
    setContext("/api/paypalCaptureOrder request body", { body: req.json() });
    captureException(e);
    console.error("Error capturing PayPal order: ", e);
    return new NextResponse(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
