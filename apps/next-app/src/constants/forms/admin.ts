// Utils
import { z } from "zod";

// * Catalog Selects
const recordUrlSchema = z
  .string({ error: "Record URL must be a string" })
  .trim()
  .url({ message: "Please enter a valid URL" })
  .refine(
    (url) => {
      try {
        const parsedUrl = new URL(url);
        const allowedHosts = ["catalog.works"];
        return allowedHosts.includes(parsedUrl.host);
      } catch (_e) {
        return false;
      }
    },
    { message: "URL must start with https://catalog.works" },
  );

export const CATALOG_SELECTS_FORM_SCHEMA = z.object({ url: recordUrlSchema });

export type CatalogSelectsFormValues = z.infer<
  typeof CATALOG_SELECTS_FORM_SCHEMA
>;

// * Featured items
const MAX_DESCRIPTION_LENGTH = 300;
const featuredItemDescriptionSchema = z
  .string({ error: "Featured item description must be a string" })
  .trim()
  .max(MAX_DESCRIPTION_LENGTH, {
    message: `Description must be less than ${MAX_DESCRIPTION_LENGTH} characters`,
  });
const featuredItemUrlSchema = z
  .string({ error: "Featured item URL must be a string" })
  .trim()
  .url({ message: "Please enter a valid URL" })
  .refine(
    (url) => {
      try {
        const parsedUrl = new URL(url);
        const allowedHosts = ["catalog.works", "notes.catalog.works"];
        return allowedHosts.includes(parsedUrl.host);
      } catch (_e) {
        return false;
      }
    },
    {
      message:
        "URL must start with https://catalog.works or https://notes.catalog.works",
    },
  );
const featuredItemImagePositionSchema = z.enum([
  "top",
  "center",
  "bottom",
  "left",
  "right",
  "left-top",
  "right-top",
  "left-bottom",
  "right-bottom",
]);
export type FeaturedItemImagePosition = z.infer<
  typeof featuredItemImagePositionSchema
>;

export const FEATURED_ITEM_FORM_SCHEMA = z.object({
  url: featuredItemUrlSchema,
  description: featuredItemDescriptionSchema,
  imagePosition: featuredItemImagePositionSchema,
});

export type FeaturedItemFormValues = z.infer<typeof FEATURED_ITEM_FORM_SCHEMA>;
