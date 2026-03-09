// Constants
import { SUPPORTED_HEADER_IMAGE_FORMATS } from "@/constants/forms/upload/upload";

// Types
import type { SupportedHeaderImageFormat } from "@/types/form";

// Utils
import { setContext, captureException } from "@sentry/nextjs";

type JobId = string;

export const uploadProfileHeader = async (
  formData: FormData,
  jwt: string,
): Promise<JobId> => {
  const endpoint = `${process.env.REST_API_URL}/api/v2/uploadProfileHeader`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
      headers: { Authorization: `Bearer ${jwt}` },
    });

    if (!response.ok) {
      const errorResponse = await response.json();
      setContext("/uploadProfileHeader response", {
        status: response.status,
        errorResponse,
      });
      throw new Error(errorResponse);
    }
    const result = await response.json();
    return result.jobId;
  } catch (error) {
    console.error("Error uploading profile header:", error);
    captureException(error);
    throw error;
  }
};

// Validation utility
export const isSupportedHeaderImageFormat = (
  format: string,
): format is SupportedHeaderImageFormat => {
  return SUPPORTED_HEADER_IMAGE_FORMATS.includes(
    format as SupportedHeaderImageFormat,
  );
};
