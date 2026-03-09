// Fees
export const PAYPAL_MICRO_FEE_PERCENTAGE = 0.0499; // 4.99%
export const PAYPAL_MICRO_FEE_FIXED = 0.09; // $0.09
export const PAYPAL_FEE_PERCENTAGE = 0.0349; // 3.49%
export const PAYPAL_FEE_FIXED = 0.49; // $0.49
export const PAYPAL_FEE_THRESHOLD = 26.67; // $26.67

// Error codes (test by putting the corresponding trigger [comment] in a <PayPalNameField />)
export const CARD_REFUSED = "0500"; // CCREJECT-REFUSED
export const CARD_EXPIRED = "5400"; // CCREJECT-EC
export const CARD_INVALID = "1330"; // CCREJECT-IA
export const CARD_DECLINED = "5100"; // CCREJECT-BANK_ERROR
export const CARD_LOST_OR_STOLEN = "9520"; // CCREJECT-LS
export const FRAUDULENT_CARD = "9500"; // CCREJECT-SF
export const INSUFFICIENT_FUNDS = "5120"; // CCREJECT-IF
export const CVC_CHECK_FAILED = "00N7"; // CCREJECT-CVV_F
export const LUHN_CHECK_FAILED = "5180"; // CCREJECT-IRC
