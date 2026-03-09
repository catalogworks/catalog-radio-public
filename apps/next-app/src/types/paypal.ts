// Types
import type { CreditCardBrand } from "./paymentMethods";
import type { Address } from "viem";
import type { UUID } from "./misc";

export interface PayPalClientTokenResponse {
  clientToken: string;
}

export interface PayPalPurchaseMetadata {
  purchaseType: "release" | "track" | "cosign" | "batch";
  buyerAddress: string | Address;
  chainId?: 84532 | 8453;
  recipientAddress?: string | Address;
  trackId?: UUID;
  releaseId?: UUID;
  batchData?: {
    trackIds?: Array<UUID>;
    releaseIds?: Array<UUID>;
  };
  referralAddress0?: string | Address;
  referralAddress1?: string | Address;
  jobId?: UUID; // do not use this field when populating orders
}

export enum PayPalPurchaseOrderItemCategory {
  DIGITAL_GOODS = "DIGITAL_GOODS",
  PHYSICAL_GOODS = "PHYSICAL_GOODS",
  DONATION = "DONATION",
}

export interface CreatePayPalOrderRequest {
  cart_items: Array<{
    name: string;
    description: string;
    quantity: number;
    sku?: string;
    url?: string;
    category?: PayPalPurchaseOrderItemCategory;
    image_url?: string;
    tax?: {
      currency_code: string;
      value: string;
    };
    unit_amount: {
      currency_code: string;
      value: string;
    };
  }>;
  metadata?: PayPalPurchaseMetadata;
  savePreferredCard: boolean;
  paypalVaultId: string | undefined;
  paypalCustomerId: string | undefined;
  requestId: string;
}

export type CreatePayPalOrderCartItems = CreatePayPalOrderRequest["cart_items"];

export interface CreatePayPalOrderResponse {
  id: string;
  status: string;
  links: Array<{
    href: string;
    rel: string;
    method: string;
  }>;
}

export interface PayPalCaptureOrderResponse {
  id: string;
  status: string;
  payment_source: {
    // payment_source is an incomplete copy of the full type, see complete reference below
    // https://developer.paypal.com/docs/api/orders/v2/#definition-payment_source
    card?: {
      expiry: string;
      attributes?: {
        vault?: {
          id: string;
          status: "VAULTED";
          customer: {
            id: string;
          };
        };
      };
      type?: string;
      bin_details?: {
        bin: string;
        issuing_bank: string;
        bin_country_code: string;
      };
    };
    paypal?: {
      email_address: string;
      account_id?: string;
      address?: {
        country_code: string;
      };
    };
    apple_pay?: {
      id: string;
    };
    google_pay?: {
      email_address: string;
      card: {
        type: string;
        brand: string;
      };
    };
  };
  purchase_units: Array<{
    payments: {
      captures: Array<{
        id: string;
        status: string;
        processor_response: {
          response_code:
            | "0500"
            | "5400"
            | "1330"
            | "5100"
            | "9520"
            | "9500"
            | "5120"
            | "00N7"
            | "5180";
        };
        amount: {
          currency_code: string;
          value: string;
        };
      }>;
    };
  }>;
  payer?: {
    address?: {
      country_code: string;
    };
  };
}

export type PayPalVaultResponse = {
  id: string;
  customer: {
    id: string;
  };
  payment_source: {
    card: {
      last_digits: string;
      brand: CreditCardBrand;
      expiry: string;
      verification_status: "VERIFIED" | string;
      verification: Record<string, unknown>;
      network_transaction_reference: Record<string, unknown>;
    };
  };
  links: Array<{
    href: string;
    rel: "self" | "delete" | string;
    method: "GET" | "DELETE" | string;
    encType: string;
  }>;
};
