// Utils
import { generateUUID } from "@/utils/id";
import { setContext, captureException } from "@sentry/nextjs";

const REST_API_URL = process.env.REST_API_URL;

// creates a job on the REST API to relay splits (for a track) or update an track configuration onchain
export const setupTrack = async (trackId: string, jwt: string) => {
  try {
    const body = new FormData();
    body.append("uuid", generateUUID());
    body.append("trackId", trackId);
    const res = await fetch(`${REST_API_URL}/api/v2/setupCRTrack`, {
      method: "POST",
      headers: { Authorization: `Bearer ${jwt}` },
      body,
    });

    if (!res.ok) {
      throw new Error("Something went wrong, please try again later.");
    }

    const { jobId } = await res.json();
    return jobId;
  } catch (error) {
    console.error(`❌ error setting up track: ${trackId}: `, error);
    setContext("trackId", { trackId });
    captureException(error);
    throw error;
  }
};
