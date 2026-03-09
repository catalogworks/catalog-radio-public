"use server";

import { revalidatePath } from "next/cache";
import { UploadFormValues } from "@/constants/forms/upload/upload";
import { generateCompositeSplitArgs, generateSalt } from "@/utils/splits";
import {
  DEFAULT_UPLOAD_STORE,
  UploadReleaseResponse,
  uploadRelease as uploadReleaseImpl,
} from "@/utils/upload/uploadRelease";
import { Address } from "viem";
import {
  storeSplits,
  getExistingSplits,
  getSplitsForRelease,
  type SplitsStore,
} from "./splits";
import { determineSplitAddress } from "@/utils/api/splits";

const DEFAULT_SPLITS_STORE: SplitsStore = {
  determineSplitAddress,
  storeSplits,
  getExistingSplits,
  getSplitsForRelease,
  generateSalt,
};

/**
 * server action for validating and uploading a release to catalog-rest-api
 *
 * @param {UploadFormValues} release - the release to be uploaded
 * @param {Address} creatorId - the uploader's wallet address
 * @param {string} jwt - JSON web token of user
 * @param {boolean} isDraft - whether the release is a draft
 * @param {string} draftId - the optional draftId of the release, if applicable
 * @returns {UploadReleaseResponse} response of uploadRelease action
 */
export const uploadRelease = async (
  release: UploadFormValues,
  isLabel: boolean,
  creatorId: Address,
  releaseCompositeArgs: ReturnType<typeof generateCompositeSplitArgs> | null,
  jwt: string,
  isDraft = false,
  draftId?: string,
  store = DEFAULT_UPLOAD_STORE,
  splitsStore: SplitsStore = DEFAULT_SPLITS_STORE,
): Promise<UploadReleaseResponse> => {
  const resp = await uploadReleaseImpl(
    release,
    isLabel,
    creatorId,
    releaseCompositeArgs,
    jwt,
    isDraft,
    draftId,
    store,
    splitsStore,
  );
  if (resp.success) {
    revalidatePath(`/dashboard?userId=${creatorId}`);
  }
  return resp;
};
