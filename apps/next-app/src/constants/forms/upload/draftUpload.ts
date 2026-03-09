// Utils
import { z } from "zod";

// Constants
import { draftReleaseSchema } from "./draftRelease";
import { releaseIdSchema } from "./release";
import {
  createDraftTracksSchema,
  createSingleDraftTracksSchema,
} from "./draftTracks";
import { createSplitsSchema, type Splits } from "./splits";

export const createDraftUploadFormSchema = (
  isLabel: boolean,
  isSingleTrack: boolean,
) => {
  const baseDraftSchema = draftReleaseSchema.extend({
    tracks: isSingleTrack
      ? createSingleDraftTracksSchema(isLabel, isSingleTrack)
      : createDraftTracksSchema(isLabel, isSingleTrack),
    releaseId: releaseIdSchema,
    releaseSplits: !isSingleTrack
      ? // * bypasses Zod's validator
        // * if is multi-track use the trackSplits schema
        (z.any() as z.ZodType<Splits>)
      : createSplitsSchema(isLabel, true),
  });

  return baseDraftSchema;
};

export type DraftUploadFormValues = z.infer<
  ReturnType<typeof createDraftUploadFormSchema>
>;
