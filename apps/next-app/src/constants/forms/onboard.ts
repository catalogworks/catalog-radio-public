// Utils
import { z } from "zod";

export const LABEL_ACCESS_REQUEST_FORM_SCHEMA = z.object({
  labelName: z.string().min(1, "Please enter a label name"),
  musicLink: z
    .string({ error: "Please enter a URL" })
    .url("Please enter a valid URL"),
  email: z.string().email("Please enter a valid email address"),
});

export type LabelAccessRequestFormValues = z.infer<
  typeof LABEL_ACCESS_REQUEST_FORM_SCHEMA
>;
