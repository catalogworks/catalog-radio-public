import type { z } from "zod";
import type { JobType } from "@/types/jobs";

type JobId = string;

export interface UploadReleaseResponse {
  success: boolean;
  data?: { jobId: JobId };
  error?: string | z.ZodIssue[];
}

/**
 * Interface representing the job data fetched from /uploadCRAudio
 */
export interface AudioUploadData {
  id?: string; // track id (for editing tracks)
  arweaveTxIdLosslessAudio: string;
  arweaveTxIdCompressedAudio: string;
  mimeType: string;
  duration: number;
}

export interface ArtworkUploadData {
  artworkTxId: string;
  artworkMimeType: string;
}

export interface UploadStore {
  fetchJobData: <T extends AudioUploadData | ArtworkUploadData>(
    jobId: string,
    type: JobType,
    jwt: string,
  ) => Promise<T>;
  uploadToRestAPI: (
    form: FormData,
    releaseId: string | undefined,
    jwt: string,
    isDraft?: boolean,
  ) => Promise<JobId>;
  now: () => Date;
}
