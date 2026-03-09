// Types
import type { JobType } from "@/types/jobs";

/**
 * Fetches job data from the REST API.
 *
 * @template T
 * @param {string} jobId - The ID of the job to fetch data for.
 * @param {JobType} jobType - The type of the job to fetch data for.
 * @param {string} jwt - The JWT token for authorization.
 * @returns {Promise<T>} - A promise that resolves to the job data.
 * @throws {Error} - Throws an error if the response is not ok.
 */
export const fetchJobData = async <T>(
  jobId: string,
  jobType: JobType,
  jwt: string,
): Promise<T> => {
  const res = await fetch(
    `${process.env.REST_API_URL}/api/v2/uploadJobData/${jobId}?type=${jobType}`,
    {
      method: "GET",
      headers: { authorization: `Bearer ${jwt}` },
    },
  );

  if (!res.ok) {
    console.error(`Error fetching jobId ${jobId}`);
    throw new Error("Error fetching job data");
  }
  return await res.json();
};
