import "server-only";

import { captureException } from "@sentry/nextjs";

export const PAYPAL_API_URL = process.env.PAYPAL_API_URL as string;
const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID as string;
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET as string;

/**
 * Get an OAuth2 access token from PayPal
 * @returns string containing the OAuth2 access token
 */
export const getPayPalAccessToken = async (): Promise<string> => {
  try {
    if (!PAYPAL_API_URL) {
      throw new Error("PayPal API URL not set");
    }

    if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
      throw new Error("PayPal client ID or secret not set");
    }

    const auth = Buffer.from(
      `${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`,
    ).toString("base64");

    const response = await fetch(`${PAYPAL_API_URL}/v1/oauth2/token`, {
      method: "POST",
      body: "grant_type=client_credentials",
      headers: { Authorization: `Basic ${auth}` },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.access_token) {
      throw new Error("Unexpected API response structure from PayPal");
    }

    return data.access_token;
  } catch (error) {
    captureException(error);
    throw error;
  }
};
