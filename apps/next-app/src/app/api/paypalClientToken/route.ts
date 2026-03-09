// Utils
import { getPayPalAccessToken, PAYPAL_API_URL } from "@/utils/api/paypal";
import { setContext, captureException } from "@sentry/nextjs";

// Types
import { type NextRequest, NextResponse } from "next/server";
import type { PayPalClientTokenResponse } from "@/types/paypal";

/**
 * Generate a PayPal client token for the client to use
 * @returns string containing the client token
 */
const generateClientToken = async (): Promise<string> => {
  try {
    const accessToken = await getPayPalAccessToken();
    const url = `${PAYPAL_API_URL}/v1/identity/generate-token`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Accept-Language": "en_US",
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      setContext("PayPal API /v1/identity/generate-token response", {
        response,
      });
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.client_token) {
      setContext("PayPal API /v1/identity/generate-token response data", {
        data,
      });
      throw new Error("Unexpected API response structure from PayPal");
    }

    return data.client_token;
  } catch (error) {
    captureException(error);
    throw error;
  }
};

// This route is responsible for generating a PayPal client token
export const POST = async (
  req: NextRequest,
): Promise<NextResponse<PayPalClientTokenResponse>> => {
  try {
    const clientToken = await generateClientToken();
    return NextResponse.json({ clientToken });
  } catch (error) {
    const e = error as Error;
    captureException(e);
    console.error("Error generating PayPal client token: ", e);
    return new NextResponse(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
