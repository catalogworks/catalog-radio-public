// Utils
import { Meilisearch, type MultiSearchResponse } from "meilisearch";
import { isAddress } from "viem";

// Constants
import {
  listenerFilter,
  creatorFilter,
  releaseFilter,
  trackFilter,
  tagFilter,
  MAX_HITS,
} from "@/constants/search";
import { RELEASE_TYPE } from "@/constants/release";

// Types
import type {
  ReleaseHit,
  TagHit,
  TrackHit,
  UserHit,
} from "@catalogworks/search-utils/hits";
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import { type SearchResult, SearchResultIndexUid } from "@/types/search";

const { USER, RELEASE, TRACK, TAG } = SearchResultIndexUid;

export const meilisearchClient = new Meilisearch({
  host: process.env.NEXT_PUBLIC_MEILISEARCH_HOST as string,
  apiKey: process.env.NEXT_PUBLIC_MEILISEARCH_API_KEY,
});

// Returns the query for a specific search result index
export const createQuery = (
  indexUid: SearchResultIndexUid,
  inputText: string,
  useListenerFilter = false, // distinguishes between creators & listeners
) => {
  const query = { indexUid, q: inputText, filter: "", limit: MAX_HITS };
  switch (indexUid) {
    case USER:
      query.filter = useListenerFilter ? listenerFilter : creatorFilter;
      break;
    case RELEASE:
      query.filter = releaseFilter;
      break;
    case TRACK:
      query.filter = trackFilter;
      break;
    case TAG:
      query.filter = tagFilter;
      break;
  }
  return query;
};

// Get results for a specific query index
export const getResultsByType = <
  T extends UserHit | ReleaseHit | TrackHit | TagHit,
>(
  results: MultiSearchResponse | null,
  targetIndex: SearchResultIndexUid,
  userType: "creator" | "listener" = "creator",
) => {
  if (!results) return null;

  const indexResult =
    targetIndex === USER // decouple creator & listener results
      ? results.results.filter((r) => r.indexUid === targetIndex)[
          userType === "creator" ? 0 : 1
        ]
      : results.results.find((r) => r.indexUid === targetIndex);

  return indexResult ? { ...indexResult, hits: indexResult.hits as T[] } : null;
};

const getTrackPath = (track: TrackHit) => {
  const { artist, releases, short_url } = track;
  const release = releases[0];
  const path = release
    ? `/${artist.handle}/release/${release.short_url}/track/${short_url}`
    : `/${artist.handle}/track/${short_url}`;
  return path;
};

// compute the full artist string, filtering for primary artists & handling compilations
export const getArtistsString = (record: TrackHit | ReleaseHit) => {
  const track = "artist" in record ? (record as TrackHit) : null;
  const release = "creator" in record ? (record as ReleaseHit) : null;
  // @ts-ignore if it's not a track, it's a release
  const creator = track?.artist ?? release.creator;

  const displayedCollaborators = record.collaborators?.filter(
    ({ name, collaborator_type }) =>
      !isAddress(name) && collaborator_type === Collaborator_Types_Enum.Artist,
  );
  const collaboratorsString = displayedCollaborators
    .map((c) => c.name)
    .join(", ");

  return creator.is_label && release?.type !== RELEASE_TYPE.COMPILATION
    ? collaboratorsString // omit the label name if the creator is a label & the release isn't a compilation
    : creator.name + (collaboratorsString ? `, ${collaboratorsString}` : "");
};

// returns the path for a given search result
export const getResultPath = (
  result: SearchResult,
  indexName: SearchResultIndexUid,
) => {
  switch (indexName) {
    case USER:
      return `/${(result as UserHit).handle}`;
    case TAG:
      return `/explore?tagId=${result.id}`;
    case RELEASE: {
      const { creator, short_url } = result as ReleaseHit;
      return `/${creator.handle}/release/${short_url}`;
    }
    case TRACK: {
      return getTrackPath(result as TrackHit);
    }
    default:
      return "/"; // should be unreachable
  }
};
