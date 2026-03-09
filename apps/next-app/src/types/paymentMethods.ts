export type PaymentMethod =
  | "USDC"
  | "Credit/debit Card"
  | "PayPal"
  | "Apple Pay";

export interface UserPaymentMethod {
  paymentMethod: PaymentMethod;
  paypalCustomerId: string | undefined;
  paypalVaultId: string | undefined;
}

export type CreditCardBrand =
  | "MASTERCARD"
  | "AMEX"
  | "DISCOVER"
  | "MAESTRO"
  | "VISA"
  | "DINERSCLUB" // testing the diners club card returned DISCOVER
  | "ENROUTE" // no test card to verify this string
  | "IDEAL" // no test card to verify this string
  | "JCB" // no test card to verify this string
  | "BANCONTACT" // no test card to verify this string
  | string;
