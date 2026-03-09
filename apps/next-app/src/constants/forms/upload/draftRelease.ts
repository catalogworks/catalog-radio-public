// Utils
import { z } from "zod";
import { fetchTags } from "@/utils/tags";

// Constants
import {
  artistSchema,
  publishDateSchema,
  releaseArtworkSchema,
  releaseArweaveArtworkSchema,
  releaseDateSchema,
  releaseDescriptionSchema,
  releaseGenreSchema,
  releaseLabelSchema,
  releasePriceSchema,
  releaseSplitAddressSchema,
  releaseSplitSaltSchema,
  releaseTitleSchema,
  releaseTypeSchema,
  releaseVisibilitySchema,
} from "./release";
import { MAX_TAGS_PER_RELEASE } from "../minMax";
import { collaboratorsSchema } from "./collaborators";
import { buyToPlaySchema } from "./tracks";

export const draftReleaseSchema = z.object({
  releaseTitle: releaseTitleSchema,
  releaseArtwork: z.preprocess(
    (val) => (val === "" ? undefined : val),
    releaseArtworkSchema.optional(),
  ),
  releaseType: releaseTypeSchema.optional(),
  releasePrice: z.preprocess(
    (val) => (val === "" ? undefined : val),
    releasePriceSchema.optional(),
  ),
  releaseDescription: releaseDescriptionSchema.optional(),
  releaseLabel: releaseLabelSchema.optional(),
  releaseGenre: releaseGenreSchema.optional(),
  releaseTags: z
    .array(z.string().trim())
    .max(MAX_TAGS_PER_RELEASE, {
      message: `A maximum of ${MAX_TAGS_PER_RELEASE} tags are allowed`,
    })
    .superRefine(async (tags, ctx) => {
      if (tags && tags.length > 0) {
        const validTags = await fetchTags();
        for (const tag of tags) {
          if (!validTags?.includes(tag)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Invalid tag provided: ${tag}`,
            });
          }
        }
      }
    })
    .optional(),
  releaseVisibility: releaseVisibilitySchema.optional(),
  releaseDate: releaseDateSchema.optional(),
  publishDate: publishDateSchema.optional(),
  releaseCollaborators: collaboratorsSchema.optional(),
  releaseSplitAddress: releaseSplitAddressSchema.optional(),
  releaseSplitSalt: releaseSplitSaltSchema.optional(),
  releaseArtists: z.array(artistSchema).optional(),
  arweaveTxIdArtwork: releaseArweaveArtworkSchema.optional(),
  releaseBuyToPlay: buyToPlaySchema.optional(),
  releaseShortUrl: z.string().optional(),
});
