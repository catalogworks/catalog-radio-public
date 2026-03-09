// Utils
import { type Address, isAddress } from "viem";
import { z } from "zod";

export const walletAddressSchema = z
  .string({ error: "Please enter an address" })
  .trim()
  .refine((val) => isAddress(val), {
    message: "Please enter a valid Ethereum address",
  })
  .transform((val) => val as Address);

export const RECIPIENT_FORM_SCHEMA = z.object({
  recipient: walletAddressSchema,
});

export type RecipientFormValues = z.input<typeof RECIPIENT_FORM_SCHEMA>;

export const REVIEW_TX_CHECKBOX_FORM_SCHEMA = z.object({
  txReviewed: z.boolean().refine((val) => val === true, {
    message: "Please confirm the withdrawal details are accurate",
  }),
});

export type ReviewTxCheckboxFormValues = z.infer<
  typeof REVIEW_TX_CHECKBOX_FORM_SCHEMA
>;
