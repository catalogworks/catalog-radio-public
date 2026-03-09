// Utils
import { z } from "zod";
import { MAX_PRICE } from "./minMax";

const priceSchema = (minPrice: number) =>
  z
    .string({ error: "Please enter a price" })
    .transform((price) => (!price ? 0 : Number.parseFloat(price)))
    .refine(
      (price) => {
        if (!minPrice && price > 0 && price < 0.5) return false; // no min price, but payment is < 50¢
        if (minPrice && price < minPrice) return false; // payment is < min price
        return true;
      },
      {
        message: !minPrice
          ? "The minimum payment amount is 50¢"
          : `Price must be at least $${minPrice}`,
      },
    )
    .refine((price) => price <= MAX_PRICE, {
      message: `Price cannot exceed $${MAX_PRICE}`,
    })
    .transform((price: number) => price.toString());

export const CHECKOUT_FORM_SCHEMA = (minPrice: number) =>
  z.object({ inputtedPrice: priceSchema(minPrice) });

export type CheckoutFormValues = z.infer<
  ReturnType<typeof CHECKOUT_FORM_SCHEMA>
>;

export enum CheckoutView {
  PriceInput = "PRICE_INPUT",
  SelectPaymentMethod = "SELECT_PAYMENT_METHOD",
  CardInput = "CARD_INPUT",
  Confirmation = "CONFIRMATION",
  Success = "SUCCESS",
}
