// Utils
import { z } from "zod";

// Constants
import { userHandleSchema, userNameSchema } from "@/constants/forms/settings";
import { userLinksSchema } from "@/constants/forms/links";
import { walletAddressSchema } from "./withdraw";

const backgroundUriSchema = z
  .string({ error: "Background URI must be a string" })
  .trim()
  .startsWith("ipfs://", {
    message: "Background URI must start with 'ipfs://'",
  })
  .optional();

export const SIGNUP_FORM_SCHEMA = z.object({
  userId: walletAddressSchema,
  name: userNameSchema,
  links: userLinksSchema,
  background_uri: backgroundUriSchema,
});

export type SignupFormValues = z.input<typeof SIGNUP_FORM_SCHEMA>;

export const WELCOME = "WELCOME";
export const NAME = "NAME";
export const PROFILE = "PROFILE";

export type OnboardingView = typeof WELCOME | typeof NAME | typeof PROFILE;

export const UPDATE_USER_AFTER_SIGNUP_PAYLOAD_SCHEMA = z.object({
  userId: walletAddressSchema,
  name: userNameSchema,
  handle: userHandleSchema,
  links: userLinksSchema,
  background_uri: backgroundUriSchema,
});
