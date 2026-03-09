// Utils
import { makeGqlRequest } from "@/utils/requests";
import { parseRecordUrl } from "@/utils/links";

// Hooks
import { useQuery } from "@tanstack/react-query";

// Types
import {
  GetReleaseIdByUrlDocument,
  GetTrackIdByUrlDocument,
} from "@/gql/types/__generated__/hasura/graphql";

export const useFetchRecordIdByUrl = (recordUrl?: string) => {
  const urlParams = parseRecordUrl(recordUrl);

  // trackId fetcher
  const {
    data: trackId,
    isFetching: isTrackLoading,
    error: fetchTrackError,
  } = useQuery({
    queryKey: ["track", urlParams],
    queryFn: async () => {
      if (!urlParams?.handle || !urlParams?.shortUrl) return null;
      return makeGqlRequest({
        operation: GetTrackIdByUrlDocument,
        vars: urlParams,
      });
    },
    select: (data) => data?.data?.tracks?.[0]?.id ?? null,
    enabled: !!urlParams,
  });

  // releaseId fetcher
  const {
    data: releaseId,
    isFetching: isReleaseLoading,
    error: fetchReleaseError,
  } = useQuery({
    queryKey: ["release", urlParams],
    queryFn: async () => {
      if (!urlParams?.handle || !urlParams?.shortUrl) return null;
      return makeGqlRequest({
        operation: GetReleaseIdByUrlDocument,
        vars: urlParams,
      });
    },
    select: (data) => data?.data?.releases?.[0]?.id ?? null,
    enabled: !!urlParams,
  });

  const foundRecord = !!urlParams && (releaseId || trackId);
  const fetchingRecord = isTrackLoading || isReleaseLoading;
  const fetchRecordError =
    !!urlParams && (fetchTrackError || fetchReleaseError);
  const invalidUrl =
    !recordUrl || (recordUrl && !fetchRecordError && !foundRecord);

  return {
    trackId,
    releaseId,
    invalidUrl,
    foundRecord,
    fetchingRecord,
    fetchRecordError,
  };
};
