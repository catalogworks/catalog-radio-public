"use server";

// Constants
import { DeleteDraftReleaseDocument } from "@/gql/types/__generated__/hasura/graphql";

// Utils
import { makeGqlRequest } from "../requests";
import { captureException, setContext } from "@sentry/nextjs";
import type { UUID } from "@/types/misc";

export const deleteDraft = async (draftId: UUID, draftTrackIds: UUID[]) => {
  try {
    await makeGqlRequest({
      operation: DeleteDraftReleaseDocument,
      vars: { draftId, draftTrackIds },
      adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
    });
    return { success: true };
  } catch (error) {
    console.error("Error deleting draft", error);
    setContext("draftId", {
      draftId,
    });
    captureException(error);
    return { success: false };
  }
};
