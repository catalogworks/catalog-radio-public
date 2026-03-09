// Utils
import { z } from "zod";
import { type Address, isAddress } from "viem";
import { generateUUID } from "@/utils/id";

// Constants
import { MAX_COLLABORATORS } from "../minMax";

// Utils
import { isEmail } from "@/utils/strings";

// Types
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";

// * Used to create splits for collaborators with the role "Other"
export const DEFAULT_SPLIT = {
  uuid: generateUUID(),
  id: "" as Address,
  name: "",
  handle: "",
  pictureUri: "",
  percentage: "",
  type: Collaborator_Types_Enum.Other,
};

const splitTypeSchema = z.nativeEnum(Collaborator_Types_Enum, {
  error: "Collaborator type is required",
});

const splitIdSchema = z
  .string({ error: "Collaborator ID is required" })
  .trim()
  .refine((id) => isAddress(id), { message: "Invalid Ethereum address" })
  .transform((id) => id as Address);

const createSplitSchema = () => {
  return z
    .object({
      type: splitTypeSchema,
      uuid: z.string().uuid(),
      id: splitIdSchema,
      name: z.string().trim().optional(),
      handle: z.string().trim().optional(),
      pictureUri: z.string().trim().optional(),
      percentage: z.string(),
      email: z.string().trim().toLowerCase().optional(),
      isEmailTaken: z.boolean().optional(),
      isNewArtist: z.boolean().optional(),
    })
    .superRefine((data, ctx) => {
      if (data.isNewArtist) {
        if (data.isEmailTaken) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Email already in use",
            path: ["isEmailTaken"],
          });
        }
        if (!data.email) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Add the artist's email to finish creating their account",
            path: ["email"],
          });
        } else if (!isEmail(data.email)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Invalid email address",
            path: ["email"],
          });
        }
      }
    });
};

export const createSplitsSchema = (isLabel: boolean, isDraft = false) => {
  const schema = z
    .array(createSplitSchema())
    .min(0)
    .max(MAX_COLLABORATORS, {
      message: `Up to ${MAX_COLLABORATORS} collaborators are supported`,
    })
    .superRefine((splits, ctx) => {
      // Skip all validation for non-label single splits
      if (!isLabel && splits.length <= 1) return;

      if (isLabel && splits.length <= 1 && isDraft) return;

      // Validate individual percentages
      splits.forEach((split, index) => {
        if (!split.percentage || split.percentage === "") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Percentage is required",
            path: [index, "percentage"],
          });
          return;
        }

        const num = Number(split.percentage);
        if (Number.isNaN(num) || num < 0 || num > 100) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Percentage must be between 0 and 100",
            path: [index, "percentage"],
          });
          return;
        }
      });

      // Calculate total percentage
      const total = splits.reduce((sum, split) => {
        const percentage = Number.parseFloat(split.percentage || "0");
        return sum + percentage;
      }, 0);

      // Normalize to 2 decimal places for comparison
      const normalizedTotal = Number(total.toFixed(2));
      if (normalizedTotal !== 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Total must equal 100%",
          path: [],
        });
      }
    });

  // Make the entire schema optional for non-label accounts
  // When is present we applied the validation rules
  return !isLabel ? schema.optional() : schema;
};

export type Split = z.infer<ReturnType<typeof createSplitSchema>>;
export type Splits = z.infer<ReturnType<typeof createSplitsSchema>>;
