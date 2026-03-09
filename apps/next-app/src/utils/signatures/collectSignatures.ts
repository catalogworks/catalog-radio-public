// Utils
import {
  getCRCAddress,
  prepareNoncesForRelease,
} from "./prepareNoncesForRelease";
import {
  bulkUpdateReleaseTrackNonces,
  deleteReleaseSignatures,
  storeReleaseSignatures,
  type NonceUpdate,
  type TrackSignature,
} from "@/actions/signatures";
import { deployCRContractIfNeeded } from "@/actions/contracts";
import {
  constructTrackDataToSign,
  signTrackWithArtistWallet,
  type TrackDataToSign,
} from "./signTrack";
import { constructAlbumMintConfiguration } from "./signRelease";
import { fetchCRCSignatureForArtist, signCRCWithArtistWallet } from "./signCRC";
import { getAlbumSignatureForRelease } from "./signatures";
import { getChainIdForEnv } from "../chains";
import { captureException, setContext } from "@sentry/nextjs";

// Types
import type { Collection_Signatures_Insert_Input } from "@/gql/types/__generated__/hasura/graphql";
import type { UploadReleaseJobData, UploadTrackJobData } from "@/types/jobs";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type {
  AllocatedDraftRelease,
  AllocatedRelease,
} from "@/types/collaborators";
import type { SignTypedDataMutateAsync } from "wagmi/query";
import type { Address, WalletClient } from "viem";
import type { UUID } from "@/types/misc";

const MAX_EMBEDDED_SIGNATURE_RETRIES = 4;

const signCRCIfNeeded = async (
  wallet: WalletClient,
  address: Address,
  signingFunction: SignTypedDataMutateAsync<unknown>,
  isEmbedded: boolean,
  artistName: string,
  nonce: number,
  jwt: string,
) => {
  if (await fetchCRCSignatureForArtist(address, getChainIdForEnv(), jwt)) {
    return undefined;
  }

  return signCRCWithArtistWallet<WalletClient>(
    wallet,
    artistName,
    address,
    nonce,
    signingFunction,
    isEmbedded,
    getChainIdForEnv(),
    getCRCAddress,
  );
};

interface CollectSignaturesResponse {
  success: boolean;
  error?: string;
}

/**
 * Determines whether the track fields that need to go on-chain have changed
 * */
const hasOnchainTrackDataChanged = (
  track: UploadTrackJobData,
  previousReleaseData: AllocatedRelease,
) => {
  if (!track.trackId) return true;

  const previousTrack = previousReleaseData.tracks.find(
    (t) => t.track.id === track.trackId,
  );

  if (!previousTrack) return true;

  // price and payout address are the only on-chain fields of note here
  return (
    // @ts-ignore // ? no idea why it thinks payout_address doesn't exist on AllocatedRelease["tracks"][0]["track"]
    previousTrack.track.payout_address !== track.payoutAddress ||
    previousTrack.track.price !== track.price
  );
};

/**
 * Determines whether the album fields that need to go on-chain have changed
 * */
export const hasOnchainAlbumDataChanged = (
  job: UploadReleaseJobData,
  previousReleaseData: AllocatedRelease | AllocatedDraftRelease,
  formValues: UploadFormValues,
) => {
  if (formValues.tracks.some((x) => !x.trackId)) {
    // new track means we will have different tokenIds, resulting in an on-chain change
    return true;
  }

  // Determine the correct property for tracks based on the type of previousReleaseData
  const previousTracks =
    "draft_tracks" in previousReleaseData
      ? previousReleaseData.draft_tracks
      : previousReleaseData.tracks;

  const isDraft = "draft_tracks" in previousReleaseData;

  if (isDraft) {
    return true; // always return true for draft releases
  }

  if (formValues.tracks.length !== previousTracks.length) {
    // one or more tracks have been deleted or added, resulting in an on-chain change
    return true;
  }

  // price and payout address are the only on-chain fields of note here
  return (
    job.price !== previousReleaseData.price ||
    job.releasePayoutAddress !== previousReleaseData.payout_address
  );
};

export const prepareTrackDataToSignForRelease = ({
  isEmbedded,
  crContractAddress,
  nextArtistNonce,
  isEditing,
  previousReleaseData,
  jobData,
  address,
}: {
  isEmbedded: boolean;
  crContractAddress: Address;
  nextArtistNonce: number;
  isEditing: boolean;
  previousReleaseData?: AllocatedRelease;
  jobData: UploadReleaseJobData;
  address: Address;
}) => {
  const nonceUpdates: NonceUpdate[] = [];
  const trackDataToSign: TrackDataToSign[] = [];
  for (let i = 0; i < jobData.tracks.length; i++) {
    const track = jobData.tracks[i];
    const payoutAddress = jobData.tracks[i].payoutAddress;
    const nonce = nextArtistNonce + i;

    // TODO - be more explicit about checking for existence of track_signature instead of relying on visibility field to infer this
    if (
      isEditing &&
      previousReleaseData &&
      !previousReleaseData.is_hidden_by_artist && // i.e. previously public (so track sig. exists)
      !hasOnchainTrackDataChanged(jobData.tracks[i], previousReleaseData)
    ) {
      continue;
    }

    trackDataToSign.push(
      constructTrackDataToSign(
        track,
        address,
        crContractAddress,
        nonce,
        isEmbedded,
        payoutAddress,
      ),
    );
    nonceUpdates.push({
      release_id: jobData.releaseId,
      track_id: track.trackId,
      order: i + 1,
      nonce,
    });
  }
  return { nonceUpdates, trackDataToSign };
};

export const constructAlbumMintConfigurationIfNeeded = ({
  jobData,
  address,
  previousReleaseData,
  formValues,
  trackTokenIds,
  isEmbedded,
  nextArtistNonce,
  releasePayoutAddress,
  crContractAddress,
  nextTokenId,
}: {
  previousReleaseData?: AllocatedRelease;
  address: Address;
  jobData: UploadReleaseJobData;
  formValues?: UploadFormValues;
  nextTokenId: number;
  crContractAddress: Address;
  nextArtistNonce: number;
  isEmbedded: boolean;
  trackTokenIds: { [trackId: UUID]: string };
  releasePayoutAddress: Address;
}) => {
  if (
    !previousReleaseData ||
    !formValues ||
    hasOnchainAlbumDataChanged(jobData, previousReleaseData, formValues)
  ) {
    // take a signature for the album mint configuration, regardless of whether its already on-chain

    // NOTE - this signature is not used directly, however we use this database row as a source of truth of a pending album edit/create needing to be applied
    // i.e. if there is a row in `album_mint_configurations` w/ `transaction_hash=null`, then the backend knows to process this
    // when processing an album purchase, the backend looks for `album_mint_configuration` rows w/ `transaction_hash=null`, processes them and then sets the `transaction_hash`
    return constructAlbumMintConfiguration({
      release: jobData,
      artist: address,
      nextTokenId,
      crContractAddress,
      nonce: nextArtistNonce + jobData.tracks.length,
      payoutAddress: releasePayoutAddress,
      isEmbedded,
      trackTokenIds,
    });
  }

  // in this case we do not want to update the album signature (everything is unchanged so no on-chain transactions needed)
  return [];
};

export const collectSignaturesWithRetry = async (
  wallet: WalletClient,
  jobData: UploadReleaseJobData,
  address: Address,
  artistName: string,
  jwt: string,
  isEditing: boolean,
  signingFunction: SignTypedDataMutateAsync<unknown>,
  isEmbedded: boolean,
  previousReleaseData?: AllocatedRelease,
  formValues?: UploadFormValues,
): Promise<CollectSignaturesResponse> => {
  if (!isEmbedded) {
    // injected wallets have no retry (in case they reject the transaction)
    return await collectSignatures(
      wallet,
      jobData,
      address,
      artistName,
      jwt,
      isEditing,
      signingFunction,
      isEmbedded,
      previousReleaseData,
      formValues,
    );
  }

  let lastError: string | undefined = undefined;
  for (let i = 0; i < MAX_EMBEDDED_SIGNATURE_RETRIES; i++) {
    const { success, error } = await collectSignatures(
      wallet,
      jobData,
      address,
      artistName,
      jwt,
      isEditing,
      signingFunction,
      isEmbedded,
      previousReleaseData,
      formValues,
    );
    if (success) {
      return { success, error };
    }
    lastError = error;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return { success: false, error: lastError };
};

/**
 * Collects and stores all signatures for an upload/edit job
 * */
export const collectSignatures = async (
  wallet: WalletClient,
  jobData: UploadReleaseJobData,
  address: Address,
  artistName: string,
  jwt: string,
  isEditing: boolean,
  signingFunction: SignTypedDataMutateAsync<unknown>,
  isEmbedded: boolean,
  previousReleaseData?: AllocatedRelease,
  formValues?: UploadFormValues,
): Promise<CollectSignaturesResponse> => {
  const {
    error,
    nextArtistNonce,
    nextTokenId,
    nextCollectionNonce,
    crContractAddress,
    albumId,
    trackTokenIds,
  } = await prepareNoncesForRelease(
    wallet,
    address,
    artistName,
    jobData.releaseId,
    jwt,
  );

  if (error) {
    // user rejected the CRContract creation (if applicable) or db error occurred re: nonces
    return {
      success: false,
      error: "Failed to collect signatures",
    };
  }

  const trackSignatures: TrackSignature[] = [];

  const { trackDataToSign, nonceUpdates } = prepareTrackDataToSignForRelease({
    address,
    isEmbedded,
    crContractAddress,
    nextArtistNonce,
    isEditing,
    previousReleaseData,
    jobData,
  });

  const albumMintConfigurations = constructAlbumMintConfigurationIfNeeded({
    jobData,
    address,
    previousReleaseData,
    formValues,
    trackTokenIds,
    isEmbedded,
    nextArtistNonce,
    releasePayoutAddress: jobData.releasePayoutAddress,
    crContractAddress,
    nextTokenId,
  });

  let collectionSignature: Collection_Signatures_Insert_Input | undefined;

  try {
    for (const data of trackDataToSign) {
      trackSignatures.push(
        await signTrackWithArtistWallet(data, signingFunction, isEmbedded),
      );

      // sleep 250 ms between signatures (to keep wallets wallet)
      await new Promise((resolve) => setTimeout(resolve, 250));
    }

    if (!albumId) {
      // if the artist's CRContract is not yet setup, collect necessary signatures
      collectionSignature = await signCRCIfNeeded(
        wallet,
        address,
        signingFunction,
        isEmbedded,
        artistName,
        nextCollectionNonce,
        jwt,
      );
    }
  } catch (error) {
    setContext("collectSignatures", {
      releaseId: jobData.releaseId,
      creatorId: address,
      artistName,
    });
    captureException(error);
    console.error("an error occured while collecting signatures");
    console.error(error);
    // user rejected some signature or otherwise failed to collect signature
    return { success: false, error: "Failed to collect signatures" };
  }

  // TODO - combine both of these db writes into 1 mutation
  const successfullyStoredNonces = await bulkUpdateReleaseTrackNonces(
    nonceUpdates,
    [],
    [],
    jwt,
  );

  if (!successfullyStoredNonces) {
    return {
      success: false,
      error: "Failed to save signatures",
    };
  }

  const res = await storeReleaseSignatures(
    jobData.releaseId,
    trackSignatures,
    albumMintConfigurations,
    collectionSignature,
    isEditing,
    jwt,
  );

  if (res.error) {
    return {
      success: false,
      error: "Failed to save signatures",
    };
  }

  console.log("Succesfully stored signatures");

  // collection signatures are stored so now deploy
  // TODO - decide whether we should track this job progress and display error feedback
  deployCRContractIfNeeded(address, jwt);

  return {
    success: true,
  };
};

/**
 * Clears signatures for a job that is going from public to private visibility, recollecting any later album signatures
 * */
export const clearSignatureAndRecollect = async (
  jobData: UploadReleaseJobData,
  jwt: string,
): Promise<CollectSignaturesResponse> => {
  const albumSignature = await getAlbumSignatureForRelease(jobData.releaseId);

  if (!albumSignature || albumSignature.transaction_id) {
    // no signature means there's nothing to do
    // signature with transaction_id means we've already transmitted on-chain so we leave the signatures alone
    return {
      success: true,
    };
  }

  await deleteReleaseSignatures(jobData.releaseId, jwt);

  return {
    success: true,
  };
};
