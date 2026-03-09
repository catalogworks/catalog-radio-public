import { z } from "zod";
import { MAX_USER_NAME_LENGTH } from "./minMax";
import { IS_PROD_ENV } from "../env";

export const INVITE_FORM_DEFAULT_VALUES = {
  name: "",
  email: "",
  isLabel: false,
  sendEmail: true,
};

export const INVITE_FORM_SCHEMA = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .max(MAX_USER_NAME_LENGTH, {
      message: `Name must be ≤ ${MAX_USER_NAME_LENGTH} chars`,
    }),
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email({ message: "Please enter a valid email" })
    .refine((email) => IS_PROD_ENV || email.endsWith("@catalog.works"), {
      message: "Only @catalog.works emails are allowed in development",
    }),
  isLabel: z.boolean().optional(),
  sendEmail: z.boolean().optional(),
});

export type InviteFormValues = z.infer<typeof INVITE_FORM_SCHEMA>;
