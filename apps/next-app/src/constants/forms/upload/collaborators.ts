// Utils
import { z } from "zod";
import { type Address, isAddress } from "viem";

// Constants
import { MAX_COLLABORATORS } from "../minMax";

// Types
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";

export const emailSchema = z
  .string({ error: "Email must be a string" })
  .trim()
  .toLowerCase()
  .email({ message: "Invalid email" });
const collaboratorTypeSchema = z.nativeEnum(Collaborator_Types_Enum, {
  error: "Invalid collaborator type",
});
const collaboratorIdSchema = z
  .string({ error: "Collaborator ID must be a string" })
  .trim()
  .refine((id) => isAddress(id), { message: "Invalid Ethereum address" })
  .transform((id) => id as Address);

const collaboratorPercentageSchema = z
  .string({ error: "Percentage must be a string" })
  .trim()
  .transform((percentage) => Number(percentage))
  .refine((percentage) => percentage >= 0, {
    message: "Percentage must be a positive number",
  })
  .refine((percentage) => percentage >= 0.01, {
    message: "Percentage must at least 0.01",
  })
  .refine((percentage) => percentage <= 99.99, {
    message: "Percentage cannot exceed 99.99",
  })
  .transform((percentage: number) => percentage.toString());

const collaboratorSchema = z.object({
  type: collaboratorTypeSchema,
  uuid: z.string().uuid(),
  id: collaboratorIdSchema,
  name: z.string().trim().optional(),
  handle: z.string().trim().optional(),
  pictureUri: z.string().trim().optional(),
  percentage: collaboratorPercentageSchema,
  email: z.string().trim().toLowerCase().optional(),
});

export const collaboratorsSchema = z
  .array(collaboratorSchema)
  .min(0)
  .max(MAX_COLLABORATORS, {
    message: `Up to ${MAX_COLLABORATORS} collaborators are supported`,
  });

export type FormCollaborator = z.infer<typeof collaboratorSchema>;
