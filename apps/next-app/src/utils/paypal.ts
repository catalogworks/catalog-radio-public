// Constants
import {
  PAYPAL_MICRO_FEE_PERCENTAGE,
  PAYPAL_MICRO_FEE_FIXED,
  PAYPAL_FEE_PERCENTAGE,
  PAYPAL_FEE_FIXED,
  PAYPAL_FEE_THRESHOLD,
  CARD_REFUSED,
  CARD_EXPIRED,
  CARD_INVALID,
  CARD_DECLINED,
  CARD_LOST_OR_STOLEN,
  FRAUDULENT_CARD,
  INSUFFICIENT_FUNDS,
  CVC_CHECK_FAILED,
  LUHN_CHECK_FAILED,
} from "../constants/paypal";
import { PAYMENT_METHOD } from "@/constants/mixpanel";

// Types
import type { PayPalCaptureOrderResponse } from "@/types/paypal";

// calculates the PayPal fee based on the total amount (including the deducted fee)
export const calculatePayPalFee = (baseAmount: number | undefined): number => {
  if (!baseAmount) return 0;

  let totalAmount: number;

  // first calculate as if it's a micro-payment
  totalAmount =
    (baseAmount + PAYPAL_MICRO_FEE_FIXED) / (1 - PAYPAL_MICRO_FEE_PERCENTAGE);

  // if the total exceeds the micropayments threshold, recalculate using the standard fee
  if (totalAmount > PAYPAL_FEE_THRESHOLD) {
    totalAmount = (baseAmount + PAYPAL_FEE_FIXED) / (1 - PAYPAL_FEE_PERCENTAGE);
  }

  const fee = totalAmount - baseAmount;
  return Math.ceil(fee * 100) / 100; // round up to the nearest cent
};

export const getPayPalErrorMessage = (paypalErrorCode: string) => {
  switch (paypalErrorCode) {
    case CARD_REFUSED:
      return "This card was refused";
    case CARD_EXPIRED:
      return "This card is expired";
    case CARD_INVALID:
      return "Your card is invalid";
    case CARD_DECLINED:
      return "Your card was declined";
    case CARD_LOST_OR_STOLEN:
      return "This card is lost or stolen";
    case FRAUDULENT_CARD:
      return "This card is fraudulent";
    case INSUFFICIENT_FUNDS:
      return "This card has insufficient funds";
    case CVC_CHECK_FAILED:
      return "Your card's CVC is invalid";
    case LUHN_CHECK_FAILED:
      return "Your card number is invalid";
    default:
      return "Payment failed";
  }
};

// biome-ignore lint/suspicious/noExplicitAny: // TODO — does paypal export a type for this?
export const getPaymentMethod = (paymentSource: any) => {
  if (paymentSource.card) return PAYMENT_METHOD.CARD;
  if (paymentSource.paypal) return PAYMENT_METHOD.PAYPAL;
  if (paymentSource.apple_pay) return PAYMENT_METHOD.APPLE_PAY;
  return PAYMENT_METHOD.USDC;
};

export const extractPayerCountryCodeFromCaptureOrderResponse = (
  response: PayPalCaptureOrderResponse["payment_source"],
): string | undefined => {
  // Check card bin details
  if (response.card?.bin_details?.bin_country_code) {
    return response.card.bin_details.bin_country_code;
  }

  // Check paypal address
  if (response.paypal?.address?.country_code) {
    return response.paypal.address.country_code;
  }

  // No country code found
  return undefined;
};
