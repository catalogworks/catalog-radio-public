import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { Control } from "react-hook-form";

export type ReleaseCustomField = {
  control: Control<UploadFormValues>;
  disabled: boolean;
};

export type RootTrackFieldName = `tracks.${number}`;
export type RootCollaboratorFieldName =
  | `${RootTrackFieldName}.collaborators.${number}`
  | `releaseCollaborators.${number}`;

export type RootSplitFieldName =
  | `${RootTrackFieldName}.trackSplits.${number}`
  | `releaseSplits.${number}`;

export type RootSplitsFieldName =
  | "releaseSplits"
  | `${RootTrackFieldName}.trackSplits`;

export type RootArtistsFieldName =
  | "releaseArtists"
  | `${RootTrackFieldName}.trackArtists`;

export type SupportedImageFormat = "image/jpg" | "image/jpeg" | "image/png";

export type SupportedHeaderImageFormat =
  | SupportedImageFormat
  | "image/webp"
  | "image/gif";

export type SupportedAudioFormat =
  | "audio/aiff"
  | "audio/x-aiff"
  | "audio/wav"
  | "audio/x-wav"
  | "audio/flac"
  | "audio/x-flac";
