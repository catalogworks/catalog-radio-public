"use server";

// Constants
import type { UploadFormValues } from "@/constants/forms/upload/upload";

// Types
import type { JobType } from "@/types/jobs";

interface Job {
  jobId: string;
  type: JobType;
}

export const removeJobsOnPublish = async (
  uploadReleaseJobId: string | undefined,
  values: UploadFormValues | undefined,
  isEditing: boolean,
  jwt: string,
) => {
  const jobType = isEditing ? "EditRelease" : "UploadRelease";

  const jobs: Job[] = [];
  if (uploadReleaseJobId) {
    jobs.push({
      jobId: uploadReleaseJobId,
      type: jobType,
    });
  }

  if (values) {
    for (const track of values.tracks) {
      if (track.jobId) {
        jobs.push({
          jobId: track.jobId,
          type: "UploadAudio",
        });
      }
    }

    if (values.releaseArtwork && !values.releaseArtwork.startsWith("ar://")) {
      jobs.push({
        jobId: values.releaseArtwork,
        type: "UploadArtwork",
      });
    }
  }

  const form = new FormData();
  form.append("jobs", JSON.stringify(jobs));
  form.append("type", "UploadRelease");

  const response = await fetch(
    `${process.env.REST_API_URL as string}/api/v2/removeJobs`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
      body: form,
    },
  );

  if (!response.ok) {
    const _res = await response.json();
    if (response.status === 400) {
      const res = await response.json();
      console.error("error while removing jobs", res.errorCode || res.error);
    } else {
      console.error("error while removing jobs");
    }
  }
};
