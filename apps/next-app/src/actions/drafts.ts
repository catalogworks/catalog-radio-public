"use server";

// Utils
import {
  saveDraftRelease as saveDraftReleaseImpl,
  SaveDraftResponse,
} from "@/utils/upload/drafts";

// Constants
import type { DraftUploadFormValues } from "@/constants/forms/upload/draftUpload";
import type { Address } from "viem";

export const saveDraftRelease = async (
  draftData: DraftUploadFormValues,
  userId: Address,
  jwt: string,
): Promise<SaveDraftResponse> => {
  return saveDraftReleaseImpl(draftData, userId, jwt);
};
