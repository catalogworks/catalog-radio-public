import { useCallback, useEffect, useRef, useState } from "react";
import { useUser } from "@/store/UserContext";
import type { JobType } from "@/types/jobs";
import { isJobCompleted, streamJobProgress } from "@/utils/streamJobProgress";
import { setContext, captureException } from "@sentry/nextjs";
import { fetchJobData } from "@/utils/fetchJobData";

type UseFetchJob<T> = {
  jobData?: T;
  error?: Error;
  loading: boolean;
  progress?: number;
};

interface UseWaitForJobDataParams {
  endpoint?: string;
  jobId?: string;
  jobType: JobType;
}

export const useWaitForJobData = <T>({
  jobId,
  jobType,
}: UseWaitForJobDataParams): UseFetchJob<T> => {
  const [jobData, setJobData] = useState<T>();
  const [progress, setProgress] = useState<number>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error>();
  const { jwt } = useUser();
  const completed = useRef<boolean>(false);

  const onComplete = useCallback(
    async (jobId: string, jobType: JobType, jwt: string, retries = 0) => {
      if (completed.current) return;
      try {
        const data = await fetchJobData<T>(jobId, jobType, jwt);
        completed.current = true;
        setProgress(100); // Ensure progress is 100 on completion
        setError(undefined);
        setLoading(false);
        setJobData(data);
      } catch (error) {
        if (retries < 3) {
          console.log(`Retrying fetchJobData, attempt ${retries + 1}/3`);
          setTimeout(() => onComplete(jobId, jobType, jwt, retries + 1), 1000);
        } else {
          setContext("job info", { jobId, jobType });
          captureException(error);
          setLoading(false);
          setError(error as Error);
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (!jobId || completed.current) return;

    setProgress(0);
    setError(undefined);
    setJobData(undefined);
    setLoading(true);

    const stream = streamJobProgress(jobId, jobType)
      .onProgress(setProgress)
      .onComplete(() => onComplete(jobId, jobType, jwt))
      .onError((errorCode) => {
        setError(new Error(errorCode));
      })
      .start();

    const timeoutId = setTimeout(() => {
      isJobCompleted(jobId, jobType).then((isCompleted) => {
        if (isCompleted && !completed.current) {
          setProgress(100);
          onComplete(jobId, jobType, jwt);
        }
      });
    }, 1000);

    return () => {
      stream.stop();
      clearTimeout(timeoutId);
    };
  }, [jobId, jobType, jwt, onComplete]);

  useEffect(() => {
    if (!jobId) {
      setLoading(false);
      setJobData(undefined);
      setProgress(0);
      setError(undefined);
      completed.current = false;
    }
  }, [jobId]);

  return { jobData, progress, loading, error };
};
