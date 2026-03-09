"use server";
import "server-only";

// Utils
import { captureException, setContext } from "@sentry/nextjs";
import { makeGqlRequest } from "../requests";

// Constants
import { getChainIdForEnv } from "../chains";
import { FETCH_LIMIT } from "@/constants/profile";

// Types
import {
  GetAppearsOnReleasesWithLimitDocument,
  GetLegacyTracksWithLimitDocument,
  GetProfileCollectionDocument,
  GetReleasesWithLimitDocument,
  GetUserByIdOrHandleDocument,
  GetCoreProfileByIdOrHandleDocument,
  GetInitialReleasesByIdDocument,
  GetArtistsTabByIdDocument,
  type GetReleasesWithLimitQuery,
  type GetUserByIdOrHandleQuery,
} from "@/gql/types/__generated__/hasura/graphql";
import type {
  AppearsOnRelease,
  CatalogLegacyTrack,
  CatalogRelease,
  GridArtist,
  LocalUserReleasesCollection,
  LocalUserTrackCollection,
  UserCollection,
  UserProfile,
} from "@/types/selectors";
import type { UUID } from "@/types/misc";
import type { Address } from "viem";

const chainId = getChainIdForEnv();

export const getUserInfoByIdOrHandle = async (idOrHandle: Address | string) => {
  try {
    const res = await makeGqlRequest({
      operation: GetUserByIdOrHandleDocument,
      vars: { idOrHandle },
    });
    return res.data
      ?.catalog_users[0] as GetUserByIdOrHandleQuery["catalog_users"][0];
  } catch (error) {
    setContext("getUserInfoByIdOrHandle() args", { idOrHandle });
    captureException(error);
    console.error("Error fetching user info:", error);
    throw error;
  }
};

export const getInitialReleasesById = async (id: UUID) => {
  try {
    const res = await makeGqlRequest({
      operation: GetInitialReleasesByIdDocument,
      vars: {
        id,
        chainId,
        limit: FETCH_LIMIT,
      },
      cache: "no-store",
    });
    const externalReleases = res.data?.releases; // releases published by labels/other artists
    const user = res.data?.catalog_users[0];
    if (externalReleases && user?.releases) {
      user.releases = [...user.releases, ...externalReleases];
    }
    return {
      releases: user?.releases as CatalogRelease[],
      legacy: user?.catalog as CatalogLegacyTrack[],
    };
  } catch (error) {
    setContext("getInitialReleasesById() args", { id });
    captureException(error);
    console.error("Error fetching core initial releases for profile:", error);
    throw error;
  }
};

export const getCoreProfileByIdOrHandle = async (
  idOrHandle: Address | string,
  visitorId?: Address,
) => {
  try {
    const res = await makeGqlRequest({
      operation: GetCoreProfileByIdOrHandleDocument,
      vars: {
        idOrHandle,
        chainId,
        visitorId: visitorId ?? "",
      },
      cache: "no-store", // artists can update their profile picture
    });
    return {
      user: res.data?.catalog_users?.[0] as UserProfile,
      showAppearsOn: (res.data?.appearsOn?.aggregate?.count ?? 0) > 0,
      labels: res.data?.labels,
      showArtists:
        (res.data?.release_collaborators_aggregate?.aggregate?.count ?? 0) > 0,
      hasReleases:
        (res.data?.tracks_aggregate?.aggregate?.count ?? 0) > 0 ||
        (res.data?.releases_aggregate?.aggregate?.count ?? 0) > 0,
    };
  } catch (error) {
    setContext("getCoreProfileByIdOrHandle() args", { idOrHandle, visitorId });
    captureException(error);
    console.error("Error fetching core profile:", error);
    throw error;
  }
};

export const getArtistsTabById = async (id: string) => {
  try {
    const res = await makeGqlRequest({
      operation: GetArtistsTabByIdDocument,
      vars: {
        idOrHandle: id,
        chainId,
      },
      cache: "no-store",
    });

    const artists = (res.data?.release_collaborators.map(({ user }) => user) ??
      []) as GridArtist[]; // primary artists on the profile's releases (only for label accounts)
    return artists;
  } catch (error) {
    setContext("getArtistsTabById() args", { id });
    captureException(error);
    console.error("Error fetching artists tab:", error);
    throw error;
  }
};

// Fetch additional releases
export const getReleasesWithLimit = async ({
  handle,
  offset,
  limit,
}: {
  handle: string;
  offset: number;
  limit?: number;
}) => {
  try {
    const res = await makeGqlRequest({
      operation: GetReleasesWithLimitDocument,
      vars: { handle, chainId, offset, limit },
    });
    return res.data?.releases as GetReleasesWithLimitQuery["releases"];
  } catch (error) {
    setContext("getReleasesWithLimit() args", { handle, offset, limit });
    captureException(error);
    console.error("Error fetching releases:", error);
    throw error;
  }
};

// Fetch additional tracks
export const getLegacyTracksWithLimit = async ({
  handle,
  offset,
  limit,
}: {
  handle: string;
  offset: number;
  limit?: number;
}) => {
  try {
    const res = await makeGqlRequest({
      operation: GetLegacyTracksWithLimitDocument,
      vars: { handle, offset, limit },
    });
    return res.data?.tracks as CatalogLegacyTrack[];
  } catch (error) {
    setContext("getLegacyTracksWithLimit() args", { handle, offset, limit });
    captureException(error);
    console.error("Error fetching legacy tracks:", error);
    throw error;
  }
};

export const getAppearsOnWithLimit = async ({
  handle,
  offset,
  limit,
}: {
  handle: string;
  offset: number;
  limit?: number;
}) => {
  try {
    const res = await makeGqlRequest({
      operation: GetAppearsOnReleasesWithLimitDocument,
      vars: { idOrHandle: handle, chainId, offset, limit },
    });
    return (
      (res.data?.tracks
        .map(({ release }) => release?.[0])
        .filter(
          (release, index, self) =>
            release && // filter out null/undefined releases
            self.findIndex((r) => r?.id === release.id) === index, // remove duplicates
        ) as AppearsOnRelease[]) ?? []
    );
  } catch (error) {
    setContext("getAppearsOnWithLimit() args", { handle, offset, limit });
    captureException(error);
    console.error("Error fetching appears on releases:", error);
    throw error;
  }
};

export const getProfileCollection = async ({
  userId,
  trackIds = [],
  releaseIds = [],
  offsetCrTokens = 0,
  offsetCrAlbums = 0,
  offsetTokens = 0,
  offsetCosignTokens = 0,
}: {
  userId: Address;
  releaseIds?: UUID[];
  trackIds?: UUID[];
  offsetCrTokens?: number;
  offsetCrAlbums?: number;
  offsetTokens?: number;
  offsetCosignTokens?: number;
}) => {
  try {
    const res = await makeGqlRequest({
      operation: GetProfileCollectionDocument,
      vars: {
        userId,
        chainId,
        offsetCrTokens,
        offsetCrAlbums,
        offsetTokens,
        offsetCosignTokens,
        trackIds,
        releaseIds,
      },
    });
    return {
      collection: res.data?.users_by_pk as UserCollection,
      localTracks: res.data?.tracks as LocalUserTrackCollection,
      localReleases: res.data?.releases as LocalUserReleasesCollection,
    };
  } catch (error) {
    setContext("getProfileCollection() args", {
      userId,
      trackIds,
      releaseIds,
      offsetCrTokens,
      offsetCrAlbums,
      offsetTokens,
      offsetCosignTokens,
    });
    captureException(error);
    console.error("Error fetching profile collection:", error);
    throw error;
  }
};
