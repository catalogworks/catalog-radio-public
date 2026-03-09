// Types
import { REST_API_DOWN, type UploadErrorCode } from "@/constants/errors";
import type { UploadFormValues } from "@/constants/forms/upload/upload";

// Utils
import { getChainIdForEnv } from "./chains";
import { setContext, captureException } from "@sentry/nextjs";

// Types
import type { Address } from "viem";

const REST_API_URL = process.env.REST_API_URL;

const STALL_THRESHOLD = 10 * 1000; // 10 seconds stall detection
const MAX_RETRIES = 3;

type JobId = string;
export type UploadAudioResponse = {
  [uuid: string]: JobId;
};

export type TrackAudioFile = {
  uuid: string;
  file: File;
};

/**
 * Interface for an upload job, containing all data and callbacks needed for an upload.
 */
interface UploadJob {
  trackAudioFile: TrackAudioFile;
  jwt: string;
  userId: Address;
  onProgress: (percentage: number) => void;
  onJobIdReady: (jobId: string) => void;
  onUploadFail: (errorCode: UploadErrorCode) => void;
}

/**
 * Manages a queue of audio file uploads with configurable concurrency.
 */
export class UploadQueue {
  private concurrency: number;
  private queue: UploadJob[] = [];
  private runningUploads = 0;

  constructor(concurrency = 1) {
    this.concurrency = concurrency;
  }

  /**
   * Adds an upload job to the queue and starts processing if possible.
   * @param job - The upload job to add.
   */
  public addJob(job: UploadJob): void {
    this.queue.push(job);
    this.startNextJob();
  }

  /**
   * Starts the next job in the queue if concurrency allows.
   */
  private startNextJob(): void {
    if (this.runningUploads >= this.concurrency || this.queue.length === 0) {
      return;
    }
    const job = this.queue.shift();
    if (job) {
      this.runningUploads++;
      this.processJob(job).finally(() => {
        this.runningUploads--;
        this.startNextJob();
      });
    }
  }

  /**
   * Processes a single upload job.
   * @param job - The job to process.
   */
  private async processJob(job: UploadJob): Promise<void> {
    try {
      const jobId = await uploadAudioFile(
        job.trackAudioFile,
        job.jwt,
        job.onProgress,
      );
      job.onJobIdReady(jobId);
    } catch (error) {
      const err = error as Error;
      setContext("userId", { userId: job.userId });
      captureException(err);
      job.onUploadFail(err.message as UploadErrorCode);
    }
  }
}

/**
 * Uploads a file to filebase using a presigned url, updating progress
 * */
const uploadToFilebaseWithProgress = async (
  file: File,
  presignedUrl: string,
  onProgress: (percentage: number) => void,
): Promise<void> => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open("PUT", presignedUrl, true);
    xhr.setRequestHeader("Content-Type", file.type || "audio/wav");

    // Stall detection for large files
    let lastProgressTime = Date.now();
    let previousProgress = 0;
    const STALL_THRESHOLD = file.size > 100 * 1024 * 1024 ? 30000 : 10000; // 30s for >100MB

    const stallCheck = setInterval(() => {
      if (Date.now() - lastProgressTime > STALL_THRESHOLD) {
        xhr.abort();
      }
    }, 1000);

    xhr.upload.onprogress = (ev: ProgressEvent) => {
      lastProgressTime = Date.now();
      if (!ev.lengthComputable) return;

      const progressPercentage = (ev.loaded / ev.total) * 100.0;
      if (
        progressPercentage > 99 ||
        progressPercentage - previousProgress > 2
      ) {
        previousProgress = progressPercentage;
        onProgress(progressPercentage);
      }
    };

    xhr.onload = () => {
      clearInterval(stallCheck);
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        // Filebase might return XML error, try to parse it
        let errorMessage = `Upload failed with status ${xhr.status}`;
        try {
          if (xhr.responseText) {
            errorMessage += `: ${xhr.responseText}`;
          }
        } catch (_e) {
          // Ignore parsing errors
        }
        reject(new Error(errorMessage));
      }
    };

    xhr.onerror = () => {
      clearInterval(stallCheck);
      reject(new Error("Network error during upload"));
    };

    xhr.onabort = () => {
      clearInterval(stallCheck);
      reject(new Error("Upload stalled or aborted"));
    };

    xhr.send(file);
  });
};

/**
 * Uploads lossless audio using presigned urls from filebase, and passing the key
 * to /api/uploadCRAudio
 * */
const uploadAudioViaFilebase = async (
  trackAudioFile: TrackAudioFile,
  jwt: string,
  onProgress: (x: number) => void,
) => {
  const fileName = trackAudioFile.file.name;
  const mimeType = trackAudioFile.file.type;
  const fileSize = trackAudioFile.file.size;
  const formData = new FormData();
  formData.append("fileName", fileName);
  formData.append("fileSize", fileSize.toString());
  formData.append("mimeType", mimeType);

  const presignedRes = await fetch(`${REST_API_URL}/api/v2/presignedUrl`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${jwt}`,
    },
    body: formData,
  });

  if (!presignedRes.ok) {
    if (presignedRes.status === 400) {
      const json = await presignedRes.json();
      throw new Error(json.errorCode || json.error);
    }

    throw new Error(REST_API_DOWN);
  }

  const data = await presignedRes.json();
  const { presignedUrl, key } = data;

  await uploadToFilebaseWithProgress(
    trackAudioFile.file,
    presignedUrl,
    onProgress,
  );

  const uploadCRAudioForm = new FormData();
  uploadCRAudioForm.append("fileName", fileName);
  uploadCRAudioForm.append("filebaseKey", key);
  uploadCRAudioForm.append("chainId", getChainIdForEnv().toString());
  uploadCRAudioForm.append("uuid", trackAudioFile.uuid);

  const res = await fetch(`${REST_API_URL}/api/v2/uploadCRAudio`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${jwt}`,
    },
    body: uploadCRAudioForm,
  });

  if (!res.ok) {
    if (res.status === 400) {
      const json = await res.json();
      throw new Error(json.errorCode || json.error);
    }

    throw new Error(REST_API_DOWN);
  }

  return (await res.json()).jobId;
};

const uploadAudioFile = async (
  trackAudioFile: TrackAudioFile,
  jwt: string,
  onProgress: (x: number) => void,
  retries = MAX_RETRIES,
): Promise<JobId> => {
  let lastError: Error | undefined = undefined;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await uploadAudioViaFilebase(trackAudioFile, jwt, onProgress);
    } catch (error) {
      lastError = error as Error;
      if (attempt < retries) {
        await new Promise((res) => setTimeout(res, 1000 * attempt)); // Exponential backoff
      }
    }
  }
  throw lastError || new Error(REST_API_DOWN);
};

export const uploadFormWithProgress = async (
  formData: FormData,
  url: string,
  jwt: string,
  onProgress: (x: number) => void,
): Promise<JobId> => {
  return new Promise((resolve, reject) => {
    try {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", url, true);
      xhr.setRequestHeader("authorization", `Bearer ${jwt}`);
      // No responseType set; defaults to "text"
      // Note: while in most cases we get JSON, it's been observed (in rare cases) to return text

      xhr.onerror = () => {
        reject(new Error(REST_API_DOWN));
      };

      let lastProgressTime = Date.now();
      let previousProgress = 0;
      const stallCheck = setInterval(() => {
        if (Date.now() - lastProgressTime > STALL_THRESHOLD) {
          xhr.abort();
        }
      }, 1000);

      xhr.upload.onprogress = (ev: ProgressEvent) => {
        lastProgressTime = Date.now();
        if (!ev.lengthComputable) return;
        const progressPercentage = (ev.loaded / ev.total) * 100.0;
        if (
          progressPercentage > 99 ||
          progressPercentage - previousProgress > 2
        ) {
          previousProgress = progressPercentage;
          onProgress(progressPercentage);
        }
      };

      xhr.onreadystatechange = () => {
        if (xhr.readyState !== 4) return;
        clearInterval(stallCheck);
        if (xhr.status >= 200 && xhr.status < 300) {
          let json: { jobId?: string };
          try {
            json = JSON.parse(xhr.responseText);
          } catch (_e) {
            reject(
              new Error(
                `Failed to parse response as JSON: ${xhr.responseText}`, // Use text if not JSON
              ),
            );
            return;
          }
          if (!json?.jobId) {
            reject(
              new Error(
                `Invalid response: missing jobId - ${xhr.responseText}`,
              ),
            );
            return;
          }
          resolve(json.jobId);
        } else if (xhr.status === 400) {
          let errorMessage = "Bad request";
          try {
            const json = JSON.parse(xhr.responseText);
            errorMessage = json.errorCode || errorMessage;
          } catch (_e) {
            errorMessage = xhr.responseText || errorMessage;
          }
          reject(new Error(errorMessage));
        } else {
          reject(new Error(xhr.responseText || REST_API_DOWN)); // Include text if available
        }
      };

      xhr.onabort = () => {
        clearInterval(stallCheck);
        reject(new Error("Upload stalled or aborted"));
      };

      xhr.send(formData);
    } catch (_error) {
      reject(new Error(REST_API_DOWN));
    }
  });
};

export type UploadProgress = {
  [uuid: string]: number;
};

/**
 * Uploads audio files using the UploadQueue class.
 * @param uploadQueue - shared Upload Queue
 * @param trackAudioFiles - Audio file + uuid pairs to upload.
 * @param jwt - JSON web token.
 * @param userId - Current user triggering the upload.
 * @param onProgress - Callback for progress updates (React state setter).
 * @param onJobIdReady - Callback for when jobId is ready.
 * @param onUploadFail - Callback for upload failures.
 */
export const uploadAudioFiles = (
  uploadQueue: UploadQueue,
  trackAudioFiles: TrackAudioFile[],
  jwt: string,
  userId: Address,
  onProgress: React.Dispatch<React.SetStateAction<UploadProgress>>,
  onJobIdReady: (uuid: string, jobId: string) => void,
  onUploadFail: (uuid: string, errorCode: UploadErrorCode) => void,
) => {
  for (const trackAudioFile of trackAudioFiles) {
    const job: UploadJob = {
      trackAudioFile,
      jwt,
      userId,
      onProgress: (percentage) => {
        onProgress((prev) => ({
          ...prev,
          [trackAudioFile.uuid]: percentage,
        }));
      },
      onJobIdReady: (jobId) => onJobIdReady(trackAudioFile.uuid, jobId),
      onUploadFail: (errorCode) => onUploadFail(trackAudioFile.uuid, errorCode),
    };
    uploadQueue.addJob(job);
  }
};

/**
 * Pairs uuids from tracks with the files to upload.
 * @param tracks - Tracks from the upload form.
 * @param files - Files to upload.
 * @returns A list of uuid, file pairs.
 */
export const constructTrackAudioFiles = (
  tracks: UploadFormValues["tracks"],
  files: File[],
): TrackAudioFile[] => {
  if (tracks.length !== files.length) {
    throw new Error("Tracks and files must be same length");
  }

  const trackAudioFiles: TrackAudioFile[] = [];
  for (let i = 0; i < tracks.length; i++) {
    trackAudioFiles.push({
      uuid: tracks[i].uuid,
      file: files[i],
    });
  }
  return trackAudioFiles;
};
