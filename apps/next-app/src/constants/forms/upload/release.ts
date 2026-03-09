// Utils
import { type Address, isAddress } from "viem";
import { z } from "zod";

// Constants
import { RELEASE_TYPE, RELEASE_VISIBILITY } from "@/constants/release";
import {
  MAX_ARTISTS_PER_RELEASE_FOR_LABEL,
  MAX_ARTISTS_PER_RELEASE_FOR_ARTIST,
  MAX_DESCRIPTION_LENGTH,
  MAX_PRICE,
  MAX_TAGS_PER_RELEASE,
  MAX_TITLE_LENGTH,
  MIN_ARTISTS_PER_RELEASE,
  MIN_PRICE,
  MIN_TAGS_PER_RELEASE,
  MIN_TITLE_LENGTH,
} from "../minMax";

// Utils
import { fetchTags } from "@/utils/tags";

// check for blank string
export const releaseArtworkSchema = z
  .string({ error: "Artwork is required" })
  .refine((val) => val !== "", { message: "Artwork is required" });

export const releaseTitleSchema = z
  .string({ error: "Title is required" })
  .trim()
  .min(MIN_TITLE_LENGTH, {
    message: `Title must be at least ${MIN_TITLE_LENGTH} character`,
  })
  .max(MAX_TITLE_LENGTH, {
    message: `Title must be ≤ ${MAX_TITLE_LENGTH} characters`,
  });

export const artistSchema = z.object({
  uuid: z.string().uuid(),
  id: z.string(),
  name: z.string(),
  handle: z.string(),
  pictureUri: z.string().optional(),
  email: z.string().trim().toLowerCase().optional(),
});

export const createArtistsSchema = (
  isLabel: boolean,
  isCompilation: boolean,
) => {
  const schema = z.array(artistSchema, {
    error: "Please enter the artist's name",
  });

  if (isCompilation) {
    // Compilations have no release artists, the label is used by default -- but not stored directly in the form
    return z.array(artistSchema).length(0);
  }
  if (isLabel) {
    return schema
      .min(MIN_ARTISTS_PER_RELEASE, {
        message: "Please enter the artist's name",
      })
      .max(MAX_ARTISTS_PER_RELEASE_FOR_LABEL, {
        message: `A maximum of ${MAX_ARTISTS_PER_RELEASE_FOR_LABEL} artists are allowed`,
      });
  }

  return schema
    .max(MAX_ARTISTS_PER_RELEASE_FOR_ARTIST, {
      message: `A maximum of ${MAX_ARTISTS_PER_RELEASE_FOR_ARTIST} artists are allowed`,
    })
    .optional();
};
export const releaseTypeSchema = z.nativeEnum(RELEASE_TYPE, {
  message: "Release type is required",
});

export const releaseLabelSchema = z
  .string()
  .trim()
  .max(50, { message: `Label must be ≤ ${50} characters` })
  .optional();

export const releasePriceSchema = z
  .string({ error: "Please enter a price" })
  .transform((price) => Number.parseFloat(price))
  .refine((price) => price >= MIN_PRICE && price <= MAX_PRICE, {
    message: `Price must be $${MIN_PRICE} - $${MAX_PRICE}`,
  })
  .transform((price: number) => price.toString());

export const releaseDescriptionSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      value
        ? new TextEncoder().encode(value).length <= MAX_DESCRIPTION_LENGTH
        : true,
    {
      message: `Description cannot be more than ${MAX_DESCRIPTION_LENGTH} characters`,
    },
  )
  .optional();

export const releaseGenreSchema = z
  .string()
  .superRefine(async (tag, ctx) => {
    const validTags = await fetchTags();
    if (tag && !validTags?.includes(tag)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid tag provided: ${tag}`,
      });
    }
  })
  .optional();

export const releaseTagsSchema = z
  .array(z.string().trim())
  .min(MIN_TAGS_PER_RELEASE, {
    message: `At least ${MIN_TAGS_PER_RELEASE} tag is required`,
  })
  .max(MAX_TAGS_PER_RELEASE, {
    message: `A maximum of ${MAX_TAGS_PER_RELEASE} tags are allowed`,
  })
  .superRefine(async (tags, ctx) => {
    const validTags = await fetchTags();
    for (const tag of tags) {
      if (!validTags?.includes(tag)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Invalid tag provided: ${tag}`,
        });
      }
    }
  });

export const releaseVisibilitySchema = z.nativeEnum(RELEASE_VISIBILITY, {
  message: "Visibility is required",
});

export const releaseDateSchema = z.date().optional();

export const publishDateSchema = z.date().optional();

export const releaseSplitAddressSchema = z
  .string()
  .trim()
  .refine(
    (address): address is Address => {
      if (!address || isAddress(address)) {
        return true;
      }
      console.log("invalid release split=", address);
      return false;
    },
    { message: "Invalid release split address" },
  )
  .optional();

export const releaseSplitSaltSchema = z.string().optional();

export const releaseIdSchema = z.optional(z.string());

export const releaseArweaveArtworkSchema = z.optional(z.string());
