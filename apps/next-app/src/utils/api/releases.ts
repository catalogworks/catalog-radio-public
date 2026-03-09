"use server";
import "server-only";

// Utils
import { makeGqlRequest } from "@/utils/requests";
import { getChainIdForEnv } from "../chains";
import { captureException, setContext } from "@sentry/nextjs";

// Types
import {
  Collaborator_Types_Enum,
  GetReleaseByUrlDocument,
  GetCrTrackByUrlDocument,
  GetPlayableReleaseByIdDocument,
  GetRecordsForDashboardDocument,
  GetReleaseConfirmationDocument,
  GetDraftReleaseByUrlDocument,
  DeleteReleaseDocument,
  GetReleaseMetadataByUrlDocument,
  GetCrTrackMetadataByUrlDocument,
  CheckPrivateUrlConflictsDocument,
  UpdatePrivateUrlForReleaseDocument,
  type GetPlayableReleaseByIdQuery,
  type GetReleaseConfirmationQuery,
  type GetRecordsForDashboardQuery,
  type GetReleaseMetadataByUrlQuery,
} from "@/gql/types/__generated__/hasura/graphql";
import type {
  ReleasePageRelease,
  DashboardArchivedTrack,
  DashboardRelease,
  RecordPageCrTrack,
  DashboardDraftRelease,
  ReleasePageDraftRelease,
  RecordPageCrTrackMetadata,
  PlayableRelease,
} from "@/types/selectors";
import type { ISession } from "./session";
import type { UUID } from "@/types/misc";
import type { Address } from "viem";

const chainId = getChainIdForEnv();

export const getRecordsForDashboard = async (params: {
  userId: Address;
}) => {
  const { userId } = params;
  const res = await makeGqlRequest({
    operation: GetRecordsForDashboardDocument,
    vars: { userId, chainId },
    // using admin secret to access private releases and collaborators user data
    adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
  });
  return {
    releases: res.data?.releases as DashboardRelease[],
    isOnboardedToReferralRewards:
      res.data?.users_by_pk?.is_onboarded_to_referral_rewards ?? false,
    crc: res.data?.cr_contracts[0]
      ?.crc[0] as GetRecordsForDashboardQuery["cr_contracts"][0]["crc"][0],
    archivedTracks: res.data?.tracks as DashboardArchivedTrack[],
    drafts: res.data?.draft_releases.map((x) => ({
      isDraft: true,
      ...x,
    })) as DashboardDraftRelease[],
  };
};

export const getReleaseByUrl = async (
  idOrHandle: string | Address,
  shortUrl: string,
  useAdminSecret = false,
) => {
  const res = await makeGqlRequest({
    operation: GetReleaseByUrlDocument,
    vars: { idOrHandle, shortUrl, chainId },
    adminSecret: useAdminSecret // used to bypass hasura's 'self' role for fetching collaborator data
      ? process.env.CATALOG_PROD_HASURA_ADMIN_SECRET
      : undefined,
  });
  return res.data?.releases[0] as ReleasePageRelease;
};

export const getReleaseMetadataByUrl = async (
  idOrHandle: string | Address,
  shortUrl: string,
) => {
  const res = await makeGqlRequest({
    operation: GetReleaseMetadataByUrlDocument,
    vars: { idOrHandle, shortUrl, chainId },
    adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET, // used to bypass hasura's 'self' role for fetching collaborator data
  });
  return {
    release: res.data?.releases[0],
    isPrivateLink: res.data?.privateReleases
      ? res.data.privateReleases.length > 0
      : false,
  };
};

export const getDraftReleaseByUrl = async (
  idOrHandle: string | Address,
  shortUrl: string,
  useAdminSecret = false,
) => {
  const res = await makeGqlRequest({
    operation: GetDraftReleaseByUrlDocument,
    vars: { idOrHandle, shortUrl, chainId },
    adminSecret: useAdminSecret // used to bypass hasura's 'self' role for fetching collaborator data
      ? process.env.CATALOG_PROD_HASURA_ADMIN_SECRET
      : undefined,
  });
  return res.data?.draft_releases[0] as ReleasePageDraftRelease;
};

export const getReleaseConfirmation = async (
  handle: string,
  shortUrl: string,
  jwt: string,
) => {
  const res = await makeGqlRequest({
    operation: GetReleaseConfirmationDocument,
    vars: { handle, shortUrl, chainId },
    jwt,
    adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET, // used to bypass hasura's 'self' role for fetching collaborator data
  });
  return res.data?.releases[0] as GetReleaseConfirmationQuery["releases"][0];
};

export const getCrTrackByUrl = async (
  idOrHandle: string | Address,
  releaseShortUrl: string,
  trackShortUrl: string,
  useAdminSecret = false,
) => {
  const res = await makeGqlRequest({
    operation: GetCrTrackByUrlDocument,
    vars: { idOrHandle, releaseShortUrl, trackShortUrl, chainId },
    adminSecret: useAdminSecret // used to bypass hasura's 'self' role for fetching collaborator data
      ? process.env.CATALOG_PROD_HASURA_ADMIN_SECRET
      : undefined,
  });
  return res.data?.tracks[0] as RecordPageCrTrack;
};

export const getCrTrackMetadataByUrl = async (
  idOrHandle: string | Address,
  releaseShortUrl: string,
  trackShortUrl: string,
) => {
  const res = await makeGqlRequest({
    operation: GetCrTrackMetadataByUrlDocument,
    vars: { idOrHandle, releaseShortUrl, trackShortUrl, chainId },
    adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
  });
  return {
    track: res.data?.tracks[0] as RecordPageCrTrackMetadata,
    isPrivateLink: res.data?.privateReleases
      ? res.data.privateReleases.length > 0
      : false,
  };
};

export const getPlayableReleaseById = async (id: UUID) => {
  try {
    const res = await makeGqlRequest({
      operation: GetPlayableReleaseByIdDocument,
      vars: { id },
    });
    return {
      results: res.data
        ?.releases[0] as GetPlayableReleaseByIdQuery["releases"][0],
    };
  } catch (error) {
    setContext("releaseId", { id });
    captureException(error);
    return { error };
  }
};

export const deleteRelease = async (id: UUID) => {
  try {
    await makeGqlRequest({
      operation: DeleteReleaseDocument,
      vars: { id },
      adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
    });

    return {
      success: true,
    };
  } catch (error) {
    setContext("releaseId", { id });
    captureException(error);
    return { success: false };
  }
};

export const checkPrivateUrlConflicts = async (
  creatorId: Address,
  privateUrls: string[],
) => {
  try {
    const res = await makeGqlRequest({
      operation: CheckPrivateUrlConflictsDocument,
      vars: { creator_id: creatorId, privateUrls },
      adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
    });

    const existingPrivateUrls = new Set(
      res.data?.releases.map((x) => x.private_url).filter((x) => !!x),
    );

    return {
      success: true,
      existingPrivateUrls,
    };
  } catch (error) {
    setContext("checkPrivateUrlConflicts", { creatorId });
    captureException(error);
    return { success: false };
  }
};

export const updatePrivateUrlForRelease = async (
  releaseId: UUID,
  privateUrl: string,
) => {
  try {
    await makeGqlRequest({
      operation: UpdatePrivateUrlForReleaseDocument,
      vars: { releaseId, privateUrl },
      adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
    });

    return {
      success: true,
    };
  } catch (error) {
    setContext("updatePrivateUrlForRelease", { releaseId, privateUrl });
    captureException(error);
    return { success: false };
  }
};

// returns true if the session created or is a collaborator on the release
export const getIsViewingOwnRelease = async (
  release?: PlayableRelease | GetReleaseMetadataByUrlQuery["releases"][0],
  session?: ISession | null,
) =>
  release?.creator.id === session?.address?.toLowerCase() ||
  release?.release_collaborators?.some(
    (x) =>
      x.collaborator_id === session?.address?.toLowerCase() &&
      x.type === Collaborator_Types_Enum.Artist,
  );
