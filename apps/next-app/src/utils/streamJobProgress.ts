import type { UploadErrorCode } from "@/constants/errors";
import type { JobTypeTranscode } from "@/types/download";
import type { JobType } from "@/types/jobs";
import type { UUID } from "@/types/misc";

const MAX_RETRIES = 150;
const RETRY_DELAY_MS = 1000; // 1-second delay between retries

type Status = "completed" | "failed" | "active" | "error" | "waiting";
type ProgressMessage =
  | { error: string; status?: never; progress?: never }
  | { status: Status; progress?: never; error?: never }
  | { status?: never; progress: number; error?: never };

interface StreamJobProgress {
  onProgress(callback: (progress: number) => void): StreamJobProgress;
  onComplete(callback: (isCompleted: boolean) => void): StreamJobProgress;
  onError(callback: (error: UploadErrorCode) => void): StreamJobProgress;
  stop(): void;
  start(): StreamJobProgress;
}

/**
 * Fetches the current status of the job from the server.
 * @param {string} jobId - The unique identifier of the job.
 * @param {JobType} jobType - The type of the job (e.g., "UploadRelease").
 * @returns {Promise<Status>} The job's current status.
 */
const getJobStatus = async (jobId: UUID, jobType: JobType): Promise<Status> => {
  try {
    const res = await fetch(
      `${process.env.REST_API_URL}/api/v2/uploadJobStatus/${jobId}?type=${jobType}`,
    );
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    const status = await res.text(); // Assuming the API returns a plain text status
    return status as Status; // e.g., "completed", "failed", "active"
  } catch (error) {
    console.error("Error checking job status:", error);
    return "error"; // Fallback if the status check fails
  }
};

/**
 * Establishes a server-sent event (SSE) connection to stream the progress of a specific job upload.
 *
 * @param {string} jobId - The unique identifier of the job upload.
 * @param {JobType} type - The type of the job upload (e.g., "UploadRelease").
 * @returns {StreamJobProgress} An object with methods to register callbacks for progress updates, completion, and errors.
 */
export const streamJobProgress = (
  jobId: UUID,
  type: JobType,
): StreamJobProgress => {
  let onProgressCallback: (progress: number) => void;
  let onCompletedCallback: (isCompleted: boolean) => void;
  let onErrorCallback: (error: UploadErrorCode) => void;
  let isCompleted = false;
  const abortController = new AbortController();

  const startStream = async (retries = 0) => {
    try {
      const response = await fetch(
        `${process.env.REST_API_URL}/api/v2/uploadJobProgressStream/${jobId}?type=${type}`,
        { signal: abortController.signal },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          // Stream ended unexpectedly, check job status
          const status = await getJobStatus(jobId, type);
          if (status === "completed") {
            onCompletedCallback?.(true);
            onProgressCallback?.(100);
            isCompleted = true;
            return;
          } else if (status === "failed") {
            onErrorCallback?.("UNKNOWN_ERROR");
            return;
          } else if (
            (status === "active" || status === "waiting") &&
            retries < MAX_RETRIES
          ) {
            console.log(`Reconnecting, retry ${retries + 1}/${MAX_RETRIES}`);
            setTimeout(() => startStream(retries + 1), RETRY_DELAY_MS);
          } else {
            onErrorCallback?.("UNKNOWN_ERROR");
          }
          return;
        }

        const chunk = decoder.decode(value);
        const messages = chunk.split("\n").filter((msg) => msg.trim() !== "");

        for (const message of messages) {
          try {
            const progressMessage = JSON.parse(message) as ProgressMessage;

            if (progressMessage.error) {
              onErrorCallback?.(progressMessage.error as UploadErrorCode);
            } else if (
              progressMessage.status === "completed" ||
              progressMessage.progress === 100
            ) {
              onCompletedCallback?.(true);
              onProgressCallback?.(100);
              isCompleted = true;
              return;
            } else if (progressMessage.progress !== undefined) {
              onProgressCallback?.(progressMessage.progress);
            }
          } catch (error) {
            console.error("Error parsing message:", error);
          }
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;

      // Check job status on fetch error
      const status = await getJobStatus(jobId, type);
      if (status === "completed") {
        onCompletedCallback?.(true);
        onProgressCallback?.(100);
        isCompleted = true;
        return;
      } else if (status === "failed") {
        onErrorCallback?.("UNKNOWN_ERROR");
        return;
      } else if (
        (status === "active" || status === "waiting") &&
        retries < MAX_RETRIES
      ) {
        console.log(`Fetch failed, retry ${retries + 1}/${MAX_RETRIES}`);
        setTimeout(() => startStream(retries + 1), RETRY_DELAY_MS);
      } else {
        onErrorCallback?.("UNKNOWN_ERROR");
      }
    }
  };

  return {
    onProgress(callback: (progress: number) => void) {
      onProgressCallback = callback;
      return this;
    },
    onError(callback: (error: UploadErrorCode) => void) {
      onErrorCallback = callback;
      return this;
    },
    onComplete(callback: (isCompleted: boolean) => void) {
      onCompletedCallback = callback;
      if (isCompleted) callback(true);
      return this;
    },
    stop() {
      abortController.abort();
    },
    start() {
      startStream();
      return this;
    },
  };
};

export const streamTranscodeJobProgress = (
  jobId: UUID,
  type: JobTypeTranscode,
): StreamJobProgress => {
  let onProgressCallback: (x: number) => void;
  let onCompletedCallback: (x: boolean) => void;
  let onErrorCallback: (x: UploadErrorCode) => void;
  let isCompleted = false;
  const abortController = new AbortController();

  const startStream = async (retries = 0) => {
    try {
      const baseURL =
        process.env.CR_TRANSCODER_URL ||
        "https://cr-transcoder-production.up.railway.app";
      const response = await fetch(
        `${baseURL}/transcode/progress/stream/${jobId}?type=${type}`,
        { signal: abortController.signal },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          if (retries < MAX_RETRIES) {
            console.log(`Reconnecting, retry ${retries + 1}/${MAX_RETRIES}`);
            setTimeout(() => startStream(retries + 1), RETRY_DELAY_MS);
          } else {
            onErrorCallback?.("JOB_TIMED_OUT");
          }
          return;
        }

        const chunk = decoder.decode(value);
        const messages = chunk.split("\n").filter((msg) => msg.trim() !== "");

        for (const message of messages) {
          try {
            const progressMessage = JSON.parse(message) as ProgressMessage;

            if (progressMessage.error) {
              onErrorCallback?.(progressMessage.error as UploadErrorCode);
            } else if (progressMessage.status === "completed") {
              onCompletedCallback?.(true);
              onProgressCallback?.(100);
              isCompleted = true;
              return;
            } else if (progressMessage.progress !== undefined) {
              onProgressCallback?.(progressMessage.progress);
            }
          } catch (error) {
            console.error("Error parsing message:", error);
          }
        }
      }
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      if (retries < MAX_RETRIES) {
        console.log(`Fetch failed, retry ${retries + 1}/${MAX_RETRIES}`);
        setTimeout(() => startStream(retries + 1), RETRY_DELAY_MS);
      } else {
        onErrorCallback?.("UNKNOWN_ERROR");
      }
    }
  };

  return {
    onProgress(callback: (progress: number) => void) {
      onProgressCallback = callback;
      return this;
    },
    onError(callback: (error: UploadErrorCode) => void) {
      onErrorCallback = callback;
      return this;
    },
    onComplete(callback: (isCompleted: boolean) => void) {
      onCompletedCallback = callback;
      if (isCompleted) callback(true);
      return this;
    },
    stop() {
      abortController.abort();
    },
    start() {
      startStream();
      return this;
    },
  };
};

export const isJobCompleted = async (
  jobId: UUID,
  jobType: JobType,
): Promise<boolean> => {
  try {
    const res = await fetch(
      `${process.env.REST_API_URL}/api/v2/uploadJobStatus/${jobId}?type=${jobType}`,
    );
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    const status = await res.text();
    return status === "completed";
  } catch (error) {
    console.error("Error checking job status:", error);
    return false; // Fail gracefully instead of throwing
  }
};
