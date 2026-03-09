// Utils
import { setContext, captureException } from "@sentry/nextjs";

type JobId = string;

export const uploadAvatar = async (
  formData: FormData,
  jwt: string,
): Promise<JobId> => {
  const endpoint = `${process.env.REST_API_URL}/api/v2/uploadProfilePicture`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
      headers: { Authorization: `Bearer ${jwt}` },
    });
    if (!response.ok) {
      const errorResponse = await response.json();
      setContext("/uploadProfilePicture response", {
        status: response.status,
        errorResponse,
      });
      throw new Error(errorResponse);
    }

    const result = await response.json();
    return result.jobId;
  } catch (error) {
    console.error("Error uploading profile picture:", error);
    captureException(error);
    throw error;
  }
};
