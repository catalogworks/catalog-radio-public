// Constants
import { MIN_IMG_WIDTH, MAX_IMG_WIDTH } from "@/constants/forms/minMax";

// Utils
import { getChainIdForEnv } from "./chains";
import { generateUUID } from "./id";
import { uploadFormWithProgress } from "./uploadQueue";

type JobId = string;

/**
 * Uploads artwork to catalog-rest-api to kick off a job
 * @param {File} imageFile - artwork to upload
 * @param {string} jwt - JSON web token representing current user
 * @returns {Promise<JobId>} a promise containing jobId of the upload job
 */
export const uploadArtwork = async (
  imageFile: File,
  jwt: string,
  onProgress: React.Dispatch<React.SetStateAction<number>>,
): Promise<JobId> => {
  const form = new FormData();
  form.append("uuid", generateUUID());
  form.append("imageFile", imageFile);
  form.append("chainId", getChainIdForEnv().toString());

  return await uploadFormWithProgress(
    form,
    `${process.env.REST_API_URL}/api/v2/uploadCRArtwork`,
    jwt,
    onProgress,
  );
};

// returns true if width & height are within 30% of each other
export const validateAspectRatio = (width: number, height: number) => {
  const ratio = width / height;
  return ratio >= 0.7 && ratio <= 1.3;
};

// returns true if width & height are at least MIN_IMG_WIDTH
export const validateImageSize = (
  width: number,
  height: number,
): {
  validMinSize: boolean;
  validMaxSize: boolean;
} => {
  return {
    validMinSize: width >= MIN_IMG_WIDTH && height >= MIN_IMG_WIDTH,
    validMaxSize: width <= MAX_IMG_WIDTH && height <= MAX_IMG_WIDTH,
  };
};
