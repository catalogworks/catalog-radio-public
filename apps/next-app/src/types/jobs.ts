// Types
import type { RELEASE_TYPE, RELEASE_VISIBILITY } from "@/constants/release";

export interface UploadTrackJobData {
  title: string;
  shortURL: string;
  arweaveTxIdCompressedAudio: string;
  arweaveTxIdLosslessAudio: string;
  arweaveTxIdMetadata: string;
  contentHash: string;
  duration: number;
  price: number;
  trackId: string;
  tags: string[];
  payoutAddress: `0x${string}`;
}

export interface UploadReleaseJobData {
  releaseId: string;
  price: number;
  artworkMimeType: string;
  artworkTxId: string;
  shortURL: string;
  privateURL: string;
  title: string;
  releaseDate: string;
  tags: string[];
  tracks: UploadTrackJobData[];
  type: RELEASE_TYPE;
  artist: string;
  releaseVisibility: RELEASE_VISIBILITY;
  releasePayoutAddress: `0x${string}`;
}

export interface UploadPictureJobData {
  pictureURI: `ipfs://${string}`;
}

export type UploadProfilePictureJobData = UploadPictureJobData;
export type UploadProfileHeaderJobData = UploadPictureJobData;
export type UploadReleaseBackgroundJobData = UploadPictureJobData;

export type JobType =
  | "LegacyUpload"
  | "UploadAudio"
  | "UploadArtwork"
  | "UploadRelease"
  | "UploadProfilePicture"
  | "UpdateCRPayoutAddress"
  | "EditRelease"
  | "DeployCRContract"
  | "SetupCRAlbum"
  | "SetupCRTrack"
  | "PurchaseCRTrack"
  | "PurchaseCRAlbum"
  | "PurchaseCosignToken"
  | "DistributeSplits"
  | "WithdrawUSDC"
  | "UploadProfileHeader"
  | "UploadReleaseBackground";
