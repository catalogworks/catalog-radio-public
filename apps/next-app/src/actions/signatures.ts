// Constants
import {
  type Album_Mint_Configurations_Insert_Input,
  type Collection_Signatures_Insert_Input,
  type Update_Token_Artist_Payout_Address_Insert_Input,
  type Update_Album_Artist_Payout_Address_Insert_Input,
  AddReleaseSignaturesDocument,
  UpdateReleaseSignaturesDocument,
  UpdateReleaseTrackNoncesDocument,
  DeleteReleaseSignaturesDocument,
} from "@/gql/types/__generated__/hasura/graphql";

// Util
import { setContext, captureException } from "@sentry/nextjs";
import { makeGqlRequest } from "@/utils/requests";

export interface TrackSignature {
  track_id: string;
  signature: string;
  signed_token_data: string;
  transaction_hash: string | null;
}

export const storeReleaseSignatures = async (
  releaseId: string,
  trackSignatures: TrackSignature[],
  albumSignatures: Album_Mint_Configurations_Insert_Input[],
  collectionSignature: Collection_Signatures_Insert_Input | undefined,
  isEdit: boolean,
  jwt: string,
) => {
  try {
    const collectionSignatures = collectionSignature
      ? [collectionSignature]
      : [];
    if (isEdit) {
      const trackIds = trackSignatures.map((x) => x.track_id);
      const releaseIds = albumSignatures.map((x) => x.release_id);
      await makeGqlRequest({
        operation: UpdateReleaseSignaturesDocument,
        vars: {
          trackSignatures,
          trackIds,
          albumSignatures,
          releaseIds,
          collectionSignatures,
        },
        jwt,
      });
    } else {
      await makeGqlRequest({
        operation: AddReleaseSignaturesDocument,
        vars: {
          trackSignatures,
          albumSignatures,
          collectionSignatures,
        },
        jwt,
      });
    }

    return { signaturesCreated: true };
  } catch (error) {
    console.error(
      `❌ error saving signatures for releaseId ${releaseId}: `,
      error,
    );
    setContext("releaseId", { releaseId });
    captureException(error);
    return {
      signaturesCreated: false,
      error: "Failed to save signatures",
    };
  }
};

export interface NonceUpdate {
  track_id: string;
  release_id: string;
  order: number;
  nonce: number;
}

/**
 * Bulk updates the nonces for several tracks
 */
export const bulkUpdateReleaseTrackNonces = async (
  updates: NonceUpdate[],
  updateTokenPayout: Update_Token_Artist_Payout_Address_Insert_Input[],
  updateAlbumPayout: Update_Album_Artist_Payout_Address_Insert_Input[],
  jwt: string,
) => {
  try {
    await makeGqlRequest({
      operation: UpdateReleaseTrackNoncesDocument,
      vars: { updates, updateTokenPayout, updateAlbumPayout },
      jwt,
    });

    return true;
  } catch (e) {
    console.error("error saving nonces", e);
    console.error(updateTokenPayout);
    console.error(updateAlbumPayout);
    return false;
  }
};

export const deleteReleaseSignatures = async (
  releaseId: string,
  jwt: string,
) => {
  try {
    await makeGqlRequest({
      operation: DeleteReleaseSignaturesDocument,
      vars: { releaseId },
      jwt,
    });

    return true;
  } catch (_e) {
    return false;
  }
};
