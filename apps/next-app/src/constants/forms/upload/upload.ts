// Utils
import { z } from "zod";

// Constants
import {
  releaseArtworkSchema,
  releaseArweaveArtworkSchema,
  releaseDateSchema,
  releaseDescriptionSchema,
  releaseGenreSchema,
  releaseIdSchema,
  releaseLabelSchema,
  releasePriceSchema,
  releaseSplitAddressSchema,
  releaseSplitSaltSchema,
  releaseTagsSchema,
  releaseTitleSchema,
  releaseTypeSchema,
  releaseVisibilitySchema,
  createArtistsSchema,
  publishDateSchema,
} from "./release";
import {
  buyToPlaySchema,
  createSingleTracksSchema,
  createTracksSchema,
} from "./tracks";
import { collaboratorsSchema } from "./collaborators";
import { createSplitsSchema } from "./splits";

// Constants
import { RELEASE_TYPE, RELEASE_VISIBILITY } from "@/constants/release";

// Types
import type {
  SupportedAudioFormat,
  SupportedHeaderImageFormat,
  SupportedImageFormat,
} from "@/types/form";
import type { Splits } from "./splits";

export const SUPPORTED_IMAGE_FORMATS: SupportedImageFormat[] = [
  "image/jpg",
  "image/jpeg",
  "image/png",
];

export const SUPPORTED_HEADER_IMAGE_FORMATS: SupportedHeaderImageFormat[] = [
  "image/jpg",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export const SUPPORTED_IMAGE_FORMATS_STRING = SUPPORTED_IMAGE_FORMATS.join(",");
export const SUPPORTED_HEADER_IMAGE_FORMATS_STRING =
  SUPPORTED_HEADER_IMAGE_FORMATS.join(",");

export const SUPPORTED_AUDIO_FORMATS: SupportedAudioFormat[] = [
  "audio/aiff",
  "audio/x-aiff",
  "audio/wav",
  "audio/x-wav",
  "audio/flac",
  "audio/x-flac",
];

export const SUPPORTED_AUDIO_FORMATS_STRING = SUPPORTED_AUDIO_FORMATS.join(",");

// Validates percentage values up to 2 decimal places, limiting inputs to only 1 leading 0 and allowing empty strings
export const PERCENTAGE_PATTERN =
  /^(100(\.0{1,2})?|(([1-9][0-9]?|0)(\.[0-9]{0,2})?)?)?$/;

export const PRICE_PATTERN = /^0*(?:([1-9][0-9]{0,2})|0)(?:\.([0-9]{1,2}))?$/;

export const createUploadFormSchema = (
  isLabel: boolean,
  isSingleTrack: boolean,
  isCompilation: boolean,
) => {
  const UPLOAD_FORM_SCHEMA = z.object({
    releaseTitle: releaseTitleSchema,
    releaseArtwork: releaseArtworkSchema,
    releaseType: releaseTypeSchema,
    releasePrice: releasePriceSchema,
    releaseDescription: releaseDescriptionSchema,
    releaseLabel: releaseLabelSchema,
    releaseGenre: releaseGenreSchema,
    releaseTags: releaseTagsSchema,
    releaseVisibility: releaseVisibilitySchema,
    releaseDate: releaseDateSchema,
    publishDate: publishDateSchema,
    releaseCollaborators: collaboratorsSchema,
    releaseSplitAddress: releaseSplitAddressSchema,
    releaseSplitSalt: releaseSplitSaltSchema,
    tracks: createTracksSchema(isLabel, isSingleTrack, isCompilation),
    releaseArtists: createArtistsSchema(isLabel, isCompilation),
    releaseSplits: !isSingleTrack
      ? // * bypasses Zod's validator
        // * if is multi-track use the trackSplits schema
        (z.any() as z.ZodType<Splits>)
      : createSplitsSchema(isLabel),

    // used for editing a release
    releaseId: releaseIdSchema,
    arweaveTxIdArtwork: releaseArweaveArtworkSchema,
    releaseBuyToPlay: buyToPlaySchema,
  });

  return UPLOAD_FORM_SCHEMA;
};

export const createSingleTrackUploadFormSchema = (
  isLabel: boolean,
  isSingleTrack: boolean,
) => {
  const UPLOAD_FORM_SCHEMA = createUploadFormSchema(
    isLabel,
    isSingleTrack,
    false,
  );
  return UPLOAD_FORM_SCHEMA.merge(
    z.object({ tracks: createSingleTracksSchema(isLabel, isSingleTrack) }),
  );
};

export type UploadFormValues = z.infer<
  ReturnType<typeof createUploadFormSchema>
>;

export const DEFAULT_RELEASE_FORM_VALUES = {
  releaseTitle: "",
  releaseType: RELEASE_TYPE.SINGLE,
  releasePrice: "",
  releaseGenre: "",
  releaseLabel: "",
  releaseDescription: "",
  releaseTags: [""],
  releaseVisibility: RELEASE_VISIBILITY.PRIVATE,
  releaseDate: new Date(),
  releaseCollaborators: [],
  releaseSplitAddress: "",
  releaseArtwork: "",
  tracks: [],
  releaseArtists: [],
  releaseSplits: [],
  releaseBuyToPlay: false,
};
