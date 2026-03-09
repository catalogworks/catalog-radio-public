// Utils
import { fetchTags } from "@/utils/tags";
import { isAddress } from "viem";
import { z } from "zod";

// Constants
import {
  MAX_PRICE,
  MAX_RELEASE_LENGTH,
  MAX_TAGS_PER_TRACK,
  MAX_TITLE_LENGTH,
  MIN_PRICE,
  MIN_RELEASE_LENGTH,
  MIN_TITLE_LENGTH,
  MIN_BPM,
  MAX_BPM,
  MIN_ARTISTS_PER_TRACK,
  MAX_ARTISTS_PER_TRACK_FOR_LABEL,
  MAX_ARTISTS_PER_TRACK_FOR_ARTIST,
  MAX_COMPILATION_LENGTH,
} from "../minMax";
import { artistSchema, publishDateSchema } from "./release";
import { type Splits, createSplitsSchema } from "./splits";
import { collaboratorsSchema } from "./collaborators";

export const trackNameSchema = z
  .string({ error: "Please enter a title" })
  .trim()
  .min(MIN_TITLE_LENGTH, {
    message: `Name must be at least ${MIN_TITLE_LENGTH} character`,
  })
  .max(MAX_TITLE_LENGTH, {
    message: `Name must be ≤ ${MAX_TITLE_LENGTH} characters`,
  });

export const createTrackArtistsSchema = (isLabel: boolean, isDraft = false) =>
  (isLabel && !isDraft
    ? z.array(artistSchema, { error: "Please enter the artist's name" })
    : z.array(artistSchema)
  )
    .min(isLabel && !isDraft ? MIN_ARTISTS_PER_TRACK : 0, {
      message: "Please enter the artist's name",
    })
    .max(
      isLabel
        ? MAX_ARTISTS_PER_TRACK_FOR_LABEL
        : MAX_ARTISTS_PER_TRACK_FOR_ARTIST,
      {
        message: `A maximum of ${
          isLabel
            ? MAX_ARTISTS_PER_TRACK_FOR_LABEL
            : MAX_ARTISTS_PER_TRACK_FOR_ARTIST
        } artists are allowed`,
      },
    );

export const trackPriceSchema = z
  .string({ error: "Please enter a price" })
  .transform((price) => Number.parseFloat(price))
  .refine((price) => price >= MIN_PRICE && price <= MAX_PRICE, {
    message: `Price must be $${MIN_PRICE} - $${MAX_PRICE}`,
  })
  .transform((price: number) => price.toString());

export const trackBpmSchema = z
  .string()
  .transform((bpm) => bpm.length && Number.parseInt(bpm))
  .refine((bpm) => bpm >= MIN_BPM && bpm <= MAX_BPM, {
    message: `Please set a bpm between ${MIN_BPM} and ${MAX_BPM}`,
  })
  .transform((bpm) => bpm?.toString())
  .optional();

export const trackTagsSchema = z
  .array(z.string().trim())
  .max(MAX_TAGS_PER_TRACK, {
    message: `A maximum of ${MAX_TAGS_PER_TRACK} tags are allowed`,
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
  })
  .optional();

export const trackJobIdSchema = z.string();
export const trackUuidSchema = z.string().uuid();
export const trackSplitAddressSchema = z
  .string()
  .refine((val) => isAddress(val), { message: "Invalid track split address" })
  .optional();

export const trackSplitSaltSchema = z.string().optional();

export const arweaveSchema = z.optional(z.string());
export const mimeTypeSchema = z.optional(z.string());
export const durationSchema = z.optional(z.number());
export const trackIdSchema = z.optional(z.string());
export const buyToPlaySchema = z.boolean();

const createTrackSchema = (isLabel: boolean, isSingleTrack: boolean) =>
  z.object({
    uuid: trackUuidSchema,
    title: trackNameSchema,
    trackArtists: createTrackArtistsSchema(isLabel),
    order: z.number().int().positive(),
    price: trackPriceSchema,
    bpm: trackBpmSchema,
    trackTags: trackTagsSchema,
    collaborators: collaboratorsSchema,
    trackSplits: isSingleTrack
      ? // * bypasses Zod's validator
        // * if is single use the releaseSplits schema
        (z.any() as z.ZodType<Splits>)
      : createSplitsSchema(isLabel),
    splitAddress: trackSplitAddressSchema,
    splitSalt: trackSplitSaltSchema,
    jobId: trackJobIdSchema,
    publishDate: publishDateSchema,
    buyToPlay: buyToPlaySchema,
    // used for editing existing tracks
    arweaveTxIdLosslessAudio: arweaveSchema,
    arweaveTxIdCompressedAudio: arweaveSchema,
    mimeType: mimeTypeSchema,
    duration: durationSchema,
    trackId: trackIdSchema,
  });

const createSingleTrackSchema = (isLabel: boolean, isSingleTrack: boolean) =>
  createTrackSchema(isLabel, isSingleTrack).merge(
    z.object({ price: z.optional(z.string()) }),
  );

export const createTracksSchema = (
  isLabel: boolean,
  isSingleTrack: boolean,
  isCompilation: boolean,
) =>
  z
    .array(createTrackSchema(isLabel, isSingleTrack))
    .min(MIN_RELEASE_LENGTH, {
      message: `At least ${MIN_RELEASE_LENGTH} track is required`,
    })
    .max(isCompilation ? MAX_COMPILATION_LENGTH : MAX_RELEASE_LENGTH, {
      message: `Maximum ${isCompilation ? MAX_COMPILATION_LENGTH : MAX_RELEASE_LENGTH} tracks allowed`,
    });

export const createSingleTracksSchema = (
  isLabel: boolean,
  isSingleTrack: boolean,
) => z.array(createSingleTrackSchema(isLabel, isSingleTrack));

export type TrackSchema = z.infer<ReturnType<typeof createTrackSchema>>;
