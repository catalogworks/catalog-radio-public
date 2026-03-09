// Utils
import { getPayPalAccessToken, PAYPAL_API_URL } from "@/utils/api/paypal";
import { captureException } from "@sentry/nextjs";

// Types
import { type NextRequest, NextResponse } from "next/server";
import type { PayPalVaultResponse } from "@/types/paypal";

interface MaskedCardDetailsRequest {
  paypalVaultId: string;
}

const fetchVaultPaymentTokens = async (
  paypalVaultId: string,
): Promise<PayPalVaultResponse> => {
  const accessToken = await getPayPalAccessToken();
  const response = await fetch(
    `${PAYPAL_API_URL}/v3/vault/payment-tokens/${paypalVaultId}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to get vault details");
  }
  return data;
};

// This route is responsible for fetching vault payment tokens from paypal
export const POST = async (
  req: NextRequest,
): Promise<NextResponse<PayPalVaultResponse>> => {
  try {
    const input = (await req.json()) as MaskedCardDetailsRequest;
    return NextResponse.json(
      await fetchVaultPaymentTokens(input.paypalVaultId),
    );
  } catch (error) {
    const e = error as Error;
    captureException(e);
    console.error("Error fetching vault payment tokens: ", e);
    return new NextResponse(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
