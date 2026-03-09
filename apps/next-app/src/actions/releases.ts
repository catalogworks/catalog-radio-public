"use server";

// Constants
import { RELEASE_VISIBILITY } from "@/constants/release";

// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { makeGqlRequest } from "@/utils/requests";
import { revalidatePath } from "next/cache";
import { generateUUID } from "@/utils/id";

// Types
import {
  UpdateReleaseVisibilityDocument,
  DeleteReleaseAndAssociatedTracksDocument,
  UpdateReleaseThemeDocument,
} from "@/gql/types/__generated__/hasura/graphql";
import type { UUID } from "@/types/misc";
import type { ReleaseTheme } from "@/types/color";

const REST_API_URL = process.env.REST_API_URL;

// creates a job on the REST API to create or update an album configuration onchain
export const setupRelease = async (releaseId: string, jwt: string) => {
  try {
    const body = new FormData();
    body.append("uuid", generateUUID());
    body.append("releaseId", releaseId);
    const res = await fetch(`${REST_API_URL}/api/v2/setupCRAlbum`, {
      method: "POST",
      headers: { Authorization: `Bearer ${jwt}` },
      body,
    });

    if (!res.ok) {
      throw new Error("Failed to setup release");
    }

    const { jobId } = await res.json();
    return jobId;
  } catch (error) {
    console.error(
      `❌ error setting up release (releaseId: ${releaseId}): `,
      error,
    );
    setContext("releaseId", { releaseId });
    captureException(error);
    throw error;
  }
};

export const updateReleaseVisibility = async (
  releaseId: string,
  releaseVisibility: RELEASE_VISIBILITY,
  jwt: string,
) => {
  try {
    await makeGqlRequest({
      operation: UpdateReleaseVisibilityDocument,
      vars: {
        releaseId,
        isHiddenByArtist: releaseVisibility === RELEASE_VISIBILITY.PRIVATE,
      },
      jwt,
    });

    return { success: true };
  } catch (error) {
    console.error(
      `❌ error updating visibility for release (releaseId: ${releaseId}): `,
      error,
    );
    setContext("releaseId", { releaseId });
    captureException(error);
    return {
      success: false,
      error: "Failed to update release",
    };
  }
};

/**
 * deletes the releases row and any associated rows for a given releaseId
 * @param releaseId - release to delete
 * @param jwt - user token
 * */
export const deleteReleaseAndReleaseTracks = async (
  releaseId: string,
  jwt: string,
) => {
  try {
    await makeGqlRequest({
      operation: DeleteReleaseAndAssociatedTracksDocument,
      vars: { releaseId },
      jwt,
    });

    return { success: true };
  } catch (error) {
    console.error(
      `❌ error deleting release (releaseId: ${releaseId}): `,
      error,
    );
    setContext("releaseId", { releaseId });
    captureException(error);
    return { success: false, error: "Failed to update release" };
  }
};

export const updateReleaseTheme = async (
  theme: ReleaseTheme,
  releaseId: UUID,
  path: string,
  jwt: string,
) => {
  try {
    await makeGqlRequest({
      operation: UpdateReleaseThemeDocument,
      vars: { releaseId, theme },
      jwt,
    });
    revalidatePath(path);
    return { success: true };
  } catch (error) {
    console.error(
      `❌ error updating release theme (releaseId: ${releaseId}): `,
      error,
    );
    setContext("updateReleaseTheme() args", { releaseId, theme });
    captureException(error);
    return {
      success: false,
      error: "There was an error updating your release theme",
    };
  }
};
