// Utils
import { z } from "zod";

// Constants
import {
  MAX_USER_NAME_LENGTH,
  MAX_USER_HANDLE_LENGTH,
  MAX_USER_BIO_LENGTH,
  MIN_USER_NAME_LENGTH,
  MIN_USER_HANDLE_LENGTH,
} from "@/constants/forms/minMax";
import { Link_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import { userLinksSchema } from "./links";
const { Instagram, Twitter, Bandcamp, Soundcloud, Spotify, AppleMusic, Other } =
  Link_Types_Enum;

export const RESTRICTED_HANDLES = [
  // last updated 4/17/25
  // please keep in sync with the users table check constraint 🙏
  "about",
  "account",
  "artists",
  "collections",
  "discover",
  "dashboard",
  "explore",
  "wiki",
  "faq",
  "feed",
  "following",
  "help",
  "listeners",
  "notifications",
  "onboard",
  "privacy",
  "schemas",
  "search",
  "settings",
  "signup",
  "spaces",
  "splits",
  "support",
  "terms",
  "upload",
  "uploads",
  "verify",
  "tag",
  "tags",
  "404",
  "500",
];

export const userNameSchema = z
  .string({ error: "Please provide a name" })
  .trim()
  .min(MIN_USER_NAME_LENGTH, {
    message: `Name must be at least ${MIN_USER_NAME_LENGTH} character`,
  })
  .max(MAX_USER_NAME_LENGTH, {
    message: `Name must be ≤ ${MAX_USER_NAME_LENGTH} characters`,
  });

export const userHandleSchema = z
  .string({ error: "Please provide a username" })
  .trim()
  .toLowerCase()
  .min(MIN_USER_HANDLE_LENGTH, {
    message: `Username must be at least ${MIN_USER_HANDLE_LENGTH} characters`,
  })
  .max(MAX_USER_HANDLE_LENGTH, {
    message: `Username must be ≤ ${MAX_USER_HANDLE_LENGTH} characters`,
  })
  .regex(/^[a-z0-9-]+$/, {
    message:
      "Usernames can only use letters (a-z), numbers (0-9) & hyphens (-)",
  })
  .refine((handle) => !RESTRICTED_HANDLES.includes(handle), {
    message: "This username is taken, please try another",
  });

const userBioSchema = z
  .string({ error: "Bio must be a string" })
  .trim()
  .max(MAX_USER_BIO_LENGTH, {
    message: `Bio must be ≤ ${MAX_USER_BIO_LENGTH} characters`,
  })
  .optional();

const optionalEmailSchema = z.union([
  z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email({ message: "Please enter a valid email" })
    .optional(),
  z.literal(""),
]);

export const requiredEmailSchema = z
  .string({ error: "Email is required for artists and labels" })
  .trim()
  .toLowerCase()
  .email({ message: "Please enter a valid email" });

const preferredCardSchema = z.boolean();

const playLimitSchema = z.coerce
  .number({ error: "Play limit must be a whole number" })
  .int({ message: "Play limit must be a whole number" })
  .optional()
  .refine((limit) => !limit || (limit >= 1 && limit <= 99), {
    message: "Play limit must be between 1-99",
  });

export const LISTENER_ACCOUNT_SETTINGS_FORM_SCHEMA = z.object({
  email: optionalEmailSchema,
  playLimit: playLimitSchema,
  preferredCard: preferredCardSchema,
  purchaseEmailsEnabled: z.boolean(),
  releasePublishedEmailsEnabled: z.boolean(),
  referralEmailsEnabled: z.boolean(),
});

export const CREATOR_ACCOUNT_SETTINGS_FORM_SCHEMA = z.object({
  email: requiredEmailSchema,
  playLimit: playLimitSchema,
  preferredCard: preferredCardSchema,
  purchaseEmailsEnabled: z.boolean(),
  releasePublishedEmailsEnabled: z.boolean(),
  referralEmailsEnabled: z.boolean(),
});

export type ListenerAccountSettingsFormValues = z.input<
  typeof LISTENER_ACCOUNT_SETTINGS_FORM_SCHEMA
>;

export type CreatorAccountSettingsFormValues = z.input<
  typeof CREATOR_ACCOUNT_SETTINGS_FORM_SCHEMA
>;

export type AccountSettingsFormValues =
  | ListenerAccountSettingsFormValues
  | CreatorAccountSettingsFormValues;

export const DEFAULT_PROFILE_LINKS = {
  [Instagram]: "",
  [Twitter]: "",
  [Bandcamp]: "",
  [Soundcloud]: "",
  [Spotify]: "",
  [AppleMusic]: "",
  [Other]: "",
};

export const DEFAULT_PROFILE_SETTINGS_FORM_VALUES: ProfileSettingsFormValues = {
  name: "",
  handle: "",
  bio: "",
  links: DEFAULT_PROFILE_LINKS,
};

export const PROFILE_SETTINGS_FORM_SCHEMA = z.object({
  name: userNameSchema,
  handle: userHandleSchema,
  bio: userBioSchema,
  links: userLinksSchema,
});

export type ProfileSettingsFormValues = z.input<
  typeof PROFILE_SETTINGS_FORM_SCHEMA
>;

export const UPDATE_ACCOUNT_SETTINGS_PAYLOAD_SCHEMA = z.object({
  email: optionalEmailSchema,
  playLimit: playLimitSchema,
});

export const UPDATE_PROFILE_SETTINGS_PAYLOAD_SCHEMA = z.object({
  name: userNameSchema,
  handle: userHandleSchema,
});
