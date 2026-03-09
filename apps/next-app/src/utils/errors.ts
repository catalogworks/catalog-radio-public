// Constants
import { UPLOAD_ERROR_CODES, type UploadErrorCode } from "@/constants/errors";

export const generateErrorText = (
  title: string,
  errorCode?: UploadErrorCode,
): string => {
  const fallbackText = `Failed to upload ${title}`;
  if (!errorCode) {
    return fallbackText;
  }
  const errorText = UPLOAD_ERROR_CODES[errorCode];
  if (errorText) {
    return `${errorText} ${title}`;
  }
  return fallbackText;
};
