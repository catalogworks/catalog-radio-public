// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { getChainIdForEnv } from "./chains";
import { makeGqlRequest } from "./requests";

// Types
import {
  GetReleasesWithTagDocument,
  GetReleasesForAllTagsDocument,
  GetAllTagsWithCountsDocument,
  GetAllTagsDocument,
  type GetReleasesWithTagQuery,
  type GetAllTagsWithCountsQuery,
  type GetReleasesForAllTagsQuery,
} from "@/gql/types/__generated__/hasura/graphql";
import type { TagWithCount } from "@/types/selectors";

const chainId = getChainIdForEnv();

const tagsFetcher = () => {
  let cachedTags: string[] = [];
  return async (isTest?: boolean) => {
    if (isTest) {
      cachedTags = ["test"];
      return ["test"];
    }

    if (cachedTags.length) return cachedTags;

    try {
      const allTags = await makeGqlRequest({ operation: GetAllTagsDocument });
      const tagsArray = allTags.data?.tags || [];
      cachedTags = tagsArray.map((tag) => tag.name);
      return cachedTags;
    } catch (error) {
      captureException(error);
      console.error("Failed to fetch tags", error);
      return [];
    }
  };
};

export const fetchTags = tagsFetcher();

export const getAllTagsWithCount = async () => {
  try {
    const fetchedTags = await makeGqlRequest({
      operation: GetAllTagsWithCountsDocument,
      vars: { chainId },
    });

    return fetchedTags.data?.tags as GetAllTagsWithCountsQuery["tags"];
  } catch (error) {
    captureException(error);
    console.error("Failed to fetch tags", error);
  }
};

export const getTotalNumReleases = async () => {
  try {
    const res = await makeGqlRequest({
      operation: GetReleasesForAllTagsDocument,
      vars: { chainId },
    });
    return res.data?.releases_aggregate?.aggregate?.count;
  } catch (error) {
    captureException(error);
    console.error("Failed to fetch total number of releases", error);
    return 0;
  }
};

export const getReleasesWithTag = async (tagId: string, offset?: number) => {
  try {
    const res = await makeGqlRequest({
      operation: GetReleasesWithTagDocument,
      vars: { tagId, chainId, offset },
    });
    return res.data as GetReleasesWithTagQuery;
  } catch (error) {
    setContext("getReleasesWithTag() args", { tagId, offset });
    captureException(error);
    console.error(`Failed to fetch releases with tag (ID: ${tagId})`, error);
  }
};
export const getReleasesForAllTags = async (offset?: number) => {
  try {
    const res = await makeGqlRequest({
      operation: GetReleasesForAllTagsDocument,
      vars: { offset, chainId },
    });
    return res.data as GetReleasesForAllTagsQuery;
  } catch (error) {
    setContext("offset", { offset });
    captureException(error);
    console.error("Failed to fetch releases for all tags", error);
  }
};

export const getReleaseCountForTag = (tag: TagWithCount) => {
  // Count releases that use this tag directly
  const releasesCount = tag?.releases_aggregate?.aggregate?.count ?? 0;
  // Count releases that use this tag via release genre
  const releaseGenresCount =
    tag?.release_genres_aggregate?.aggregate?.count ?? 0;

  // Return total unique count
  return releasesCount + releaseGenresCount;
};
