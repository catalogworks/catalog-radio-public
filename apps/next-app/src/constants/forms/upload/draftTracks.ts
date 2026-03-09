// Utils
import { z } from "zod";

// Constants
import { createSplitsSchema } from "./splits";
import { collaboratorsSchema } from "./collaborators";
import {
  trackNameSchema,
  createTrackArtistsSchema,
  trackPriceSchema,
  trackBpmSchema,
  trackTagsSchema,
  trackUuidSchema,
  trackJobIdSchema,
  trackSplitAddressSchema,
  trackSplitSaltSchema,
  arweaveSchema,
  mimeTypeSchema,
  durationSchema,
  trackIdSchema,
  buyToPlaySchema,
} from "./tracks";
import { publishDateSchema } from "./release";

// Types
import type { Splits } from "./splits";

const createDraftTrackSchema = (isLabel: boolean, isSingleTrack: boolean) =>
  z.object({
    uuid: trackUuidSchema.optional(),
    title: trackNameSchema,
    jobId: trackJobIdSchema.optional(),
    trackArtists: createTrackArtistsSchema(isLabel, true).optional(),
    order: z.number().int().positive().optional(),
    price: z.preprocess(
      (val) => (val === "" ? undefined : val),
      trackPriceSchema.optional(),
    ),
    bpm: trackBpmSchema.optional(),
    trackTags: trackTagsSchema.optional(),
    collaborators: collaboratorsSchema.optional(),
    trackSplits: (isSingleTrack
      ? (z.any() as z.ZodType<Splits>)
      : createSplitsSchema(isLabel, true)
    ).optional(),
    splitAddress: trackSplitAddressSchema.optional(),
    splitSalt: trackSplitSaltSchema.optional(),
    publishDate: publishDateSchema.optional(),
    buyToPlay: buyToPlaySchema.optional(),
    arweaveTxIdLosslessAudio: arweaveSchema.optional(),
    arweaveTxIdCompressedAudio: arweaveSchema.optional(),
    mimeType: mimeTypeSchema.optional(),
    duration: durationSchema.optional(),
    trackId: trackIdSchema.optional(),
    slug: z.string().optional(),
    shortUrl: z.string().optional(),
  });

const createSingleDraftTrackSchema = (
  isLabel: boolean,
  isSingleTrack: boolean,
) =>
  createDraftTrackSchema(isLabel, isSingleTrack).merge(
    z.object({ price: z.optional(z.string()) }),
  );

export const createDraftTracksSchema = (
  isLabel: boolean,
  isSingleTrack: boolean,
) =>
  z
    .array(createDraftTrackSchema(isLabel, isSingleTrack))
    .optional()
    .transform((val) => val || []);

export const createSingleDraftTracksSchema = (
  isLabel: boolean,
  isSingleTrack: boolean,
) =>
  z
    .array(createSingleDraftTrackSchema(isLabel, isSingleTrack))
    .refine((tracks) => tracks.length > 0, {
      message: "Please add at least one track",
    })
    .optional();
