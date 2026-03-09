// Utils
import { setContext, captureException } from "@sentry/nextjs";

// Types
import type {
  CRTranscoderAlbumDownloadMinimalInput,
  CRTranscoderTrackDownloadMinimalInput,
} from "@/types/download";
import type { UUID } from "@/types/misc";

const CR_TRANSCODER_URL = process.env.CR_TRANSCODER_URL
  ? process.env.CR_TRANSCODER_URL
  : "https://cr-transcoder-production.up.railway.app";

type CRTranscoderDownloadResponse = { jobId: UUID } | { url: string };

interface InitiateDownloadResponse {
  isAvailableToDownload: boolean;
  jobId?: UUID;
  url?: string;
}

export const initiateAlbumDownloadMinimal = async (
  input: CRTranscoderAlbumDownloadMinimalInput,
  jwt: string,
): Promise<InitiateDownloadResponse> => {
  try {
    const res = await fetch(`${CR_TRANSCODER_URL}/transcode/album/minimal`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      throw new Error("Failed to initiate album download");
    }

    const response = (await res.json()) as CRTranscoderDownloadResponse;

    if ("url" in response) {
      return { isAvailableToDownload: true, url: response.url };
    }
    return { isAvailableToDownload: false, jobId: response.jobId };
  } catch (error) {
    console.error(`❌ error initiating album download: ${input.releaseId}`);
    setContext("releaseId", { releaseId: input.releaseId });
    captureException(error);
    throw error;
  }
};

export const initiateTrackDownloadMinimal = async (
  input: CRTranscoderTrackDownloadMinimalInput,
  jwt: string,
): Promise<InitiateDownloadResponse> => {
  try {
    const res = await fetch(`${CR_TRANSCODER_URL}/transcode/track/minimal`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      throw new Error("Failed to initiate track download");
    }

    const response = (await res.json()) as CRTranscoderDownloadResponse;

    if ("url" in response) {
      return { isAvailableToDownload: true, url: response.url };
    }

    return { isAvailableToDownload: false, jobId: response.jobId };
  } catch (error) {
    console.error(`❌ error initiating track download: ${input.trackId}`);
    setContext("trackId", { trackId: input.trackId });
    captureException(error);
    throw error;
  }
};
