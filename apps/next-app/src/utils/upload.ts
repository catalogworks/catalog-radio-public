// Constants
import {
  DEFAULT_RELEASE_FORM_VALUES,
  SUPPORTED_AUDIO_FORMATS,
  SUPPORTED_IMAGE_FORMATS,
  type UploadFormValues,
} from "@/constants/forms/upload/upload";
import { RELEASE_TYPE, RELEASE_VISIBILITY } from "@/constants/release";
import { MAX_FILE_SIZE_AUDIO_IN_BYTES } from "@/constants/forms/minMax";
const { PRIVATE, PUBLIC, SCHEDULED } = RELEASE_VISIBILITY;

// Utils
import { generateUUID } from "./id";

// Types
import type {
  AllocatedCollaborator,
  AllocatedDraftRelease,
  AllocatedDraftTrack,
  AllocatedRelease,
  AllocatedTrack,
} from "@/types/collaborators";
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import type { SupportedAudioFormat, SupportedImageFormat } from "@/types/form";
import type { FormCollaborator } from "@/constants/forms/upload/collaborators";
import type { ArtistSearchResult, FormArtist } from "@/types/users";
import type { UploadStore } from "@/utils/upload/uploadRelease";
import type { ISession } from "./api/session";
import type { UUID } from "@/types/misc";
import type { Address } from "viem";

const formatFileName = (filename: string) =>
  filename.split(".").slice(0, -1).join(".");

export const generateTracks = (
  currentTracksLength: number,
  newFiles: File[],
  releaseBuyToPlay: boolean,
): UploadFormValues["tracks"] => {
  // @ts-ignore
  return newFiles.map((file, index) => ({
    uuid: generateUUID(),
    title: formatFileName(file.name),
    price: "",
    order: currentTracksLength + index + 1,
    trackTags: undefined,
    buyToPlay: releaseBuyToPlay,
    collaborators: [],
    trackArtists: [],
    trackSplits: [],
  }));
};

export const categorizeAudioFiles = (files: File[]) => {
  return files.reduce<{
    supportedFiles: File[];
    unsupportedFiles: File[];
    oversizedFiles: File[];
  }>(
    (acc, file) => {
      const isSupportedFormat = isSupportedAudioFormat(file.type);
      const isOversized = file.size > MAX_FILE_SIZE_AUDIO_IN_BYTES;

      if (isSupportedFormat && !isOversized) {
        acc.supportedFiles.push(file);
      }
      if (!isSupportedFormat) {
        acc.unsupportedFiles.push(file);
      }
      if (isOversized) {
        acc.oversizedFiles.push(file);
      }

      return acc;
    },
    { supportedFiles: [], unsupportedFiles: [], oversizedFiles: [] },
  );
};

export const blockInvalidCharsForNumberInput = (
  e: React.KeyboardEvent<HTMLInputElement>,
) => ["e", "E", "+", "-"].includes(e.key) && e.preventDefault();

export const blockInvalidCharsForBpmInput = (
  e: React.KeyboardEvent<HTMLInputElement>,
) => ["e", "E", "+", "-", ".", ","].includes(e.key) && e.preventDefault();

/**
 * converts AllocatedCollaborator to collaborator item form data
 * @param collaborator - the collaborator data to convert
 * @returns - the collaborator item form data
 */
const toFormCollaborator = (collaborator: AllocatedCollaborator) => ({
  id: collaborator.collaborator_id as Address,
  uuid: generateUUID(),
  type: collaborator.type,
  percentage: collaborator.percentage.toString(),
  handle: collaborator.handle || "",
  name: collaborator.name || "",
  pictureUri: collaborator.picture_uri || "",
  email: collaborator.email,
});

const constructArtistsForm = (
  collaborators: AllocatedCollaborator[],
  creatorId: Address,
  includeCreatorAsArtist: boolean,
) => {
  // only collaborators marked as artists are returned as trackArtists
  // additional note: we include the creator as an artist, UNLESS it's a label
  return collaborators
    .filter(
      (x) =>
        (includeCreatorAsArtist || x.collaborator_id !== creatorId) &&
        x.type === "Artist" &&
        x.name,
    )
    .map((x) => ({
      uuid: generateUUID(),
      id: x.collaborator_id as string,
      name: x.name as string,
      handle: x.handle as string,
    }));
};

/**
 * constructs the releaseArtists field in the form
 * @param release - release data to populate the form with
 * @param includeCreatorAsArtist - whether we should the creator as an artist
 * */
const constructReleaseArtistForm = (
  release: AllocatedRelease | AllocatedDraftRelease,
  includeCreatorAsArtist: boolean,
) => {
  return constructArtistsForm(
    release.releaseCollaborators ? release.releaseCollaborators : [],
    release.creator?.id as Address,
    includeCreatorAsArtist,
  );
};

/**
 * constructs the initial values for one track in an edited release
 * @param track - the track data to populate the form with
 * @returns initial values for one track within the upload form
 */
const constructTrackUploadFormValues = (
  track: AllocatedTrack,
  includeCreatorAsArtist: boolean,
  creatorId: Address,
): UploadFormValues["tracks"][0] => ({
  title: track.track.title,
  uuid: track.track.id,
  price: track.track.price?.toString(),
  order: track.order,
  collaborators: [],
  trackSplits: removeNonCreatorZeroAllocations(
    track.track.artist.id as Address,
    track.trackCollaborators.map(toFormCollaborator),
  ), // TODO: combine collaborators with 0xSplits data
  splitAddress: track.track.payout_address as Address,
  jobId: "",
  trackTags: track.track.tags?.map((t) => t.tag.name),
  trackArtists: constructArtistsForm(
    track.trackCollaborators,
    creatorId,
    includeCreatorAsArtist,
  ),
  mimeType: track.track.mime_type,
  duration: track.track.duration,
  publishDate: track.track.publish_date
    ? new Date(track.track.publish_date)
    : undefined,
  arweaveTxIdLosslessAudio:
    track.track.ipfs_hash_audio ||
    track.track.arweave_tx_id_lossless_audio ||
    "",
  arweaveTxIdCompressedAudio: track.track.arweave_tx_id_compressed_audio || "",
  trackId: track.track.id,
  bpm: track.track.bpm?.toString(),
  buyToPlay: !track.track.is_playable,
});

const constructDraftTrackUploadFormValues = (
  track: AllocatedDraftTrack,
  includeCreatorAsArtist: boolean,
  creatorId: Address,
): UploadFormValues["tracks"][0] => ({
  title: track.draft_track?.title || "",
  uuid: track.draft_track?.id,
  price: track.draft_track?.price?.toString(),
  order: track.order || 1,
  collaborators: [],
  trackSplits: track.trackCollaborators?.map(toFormCollaborator) || [],
  splitAddress: track.draft_track?.payout_address
    ? (track.draft_track.payout_address as Address)
    : undefined,
  jobId: "",
  trackTags: track.draft_track?.tags?.map((t: string) => t),
  trackArtists: constructArtistsForm(
    track.trackCollaborators || [],
    creatorId,
    includeCreatorAsArtist,
  ),
  mimeType: track.draft_track?.mime_type || "",
  duration: track.draft_track?.duration,
  publishDate: track.draft_track?.publish_date
    ? new Date(track.draft_track?.publish_date)
    : undefined,
  arweaveTxIdLosslessAudio:
    track.draft_track?.ipfs_hash_audio ||
    track.draft_track?.arweave_tx_id_lossless_audio ||
    "",
  arweaveTxIdCompressedAudio:
    track.draft_track?.arweave_tx_id_compressed_audio || "",
  trackId: track.draft_track?.id,
  bpm: track.draft_track?.bpm?.toString(),
  buyToPlay: !track.draft_track?.is_playable,
});

/**
 * Filters out splits with 0% allocations, not belonging to the creator
 * @param creatorId - creator of the release
 * @param collaborators - list of collaborators (w/ allocation percentage) to filter from
 * */
const removeNonCreatorZeroAllocations = (
  creatorId: Address,
  collaborators: FormCollaborator[],
): FormCollaborator[] => {
  return collaborators.filter(
    (x) => x.id === creatorId || x.percentage !== "0",
  );
};

/**
 * constructs the initial values for the upload form based on the optional release data
 * @param release - optional release data to populate the form with
 * @returns initial values for the upload form (extracted from release if present)
 */
export const constructInitialUploadFormValues = (
  release?: AllocatedRelease,
  includeCreatorAsArtist = false,
): UploadFormValues => {
  // if we're creating a new release, return a blank form
  if (!release) return DEFAULT_RELEASE_FORM_VALUES;

  // TODO: remove once we clear out all invalid releases so they all conform to ar:// prefix
  const releaseArtwork = !release.artwork_uri
    ? ""
    : release.artwork_uri.startsWith("ar://")
      ? release.artwork_uri
      : `ar://${release.artwork_uri}`;

  // Convert the ISO string date to a Date object
  const releaseDate = release.release_date
    ? new Date(release.release_date)
    : undefined;

  const releaseVisibility = release.is_hidden_by_artist
    ? PRIVATE
    : releaseDate && releaseDate > new Date()
      ? SCHEDULED
      : PUBLIC;

  return {
    releaseId: release.id as string,
    releaseArtwork,
    releaseTitle: release.title,
    releaseType: release.type as RELEASE_TYPE,
    releasePrice: release.price.toString(),
    releaseGenre: release.release_genre?.name,
    releaseLabel: release.label || "",
    releaseDescription: release.description || "",
    releaseTags: release.tags.map((x) => x.tag.name),
    releaseVisibility,
    releaseDate,
    publishDate: release.publish_date
      ? new Date(release.publish_date)
      : undefined,
    releaseCollaborators: [],
    releaseSplits: removeNonCreatorZeroAllocations(
      release.creator.id as Address,
      release.releaseCollaborators.map(toFormCollaborator),
    ),
    releaseSplitAddress: release.payout_address,
    releaseArtists: constructReleaseArtistForm(release, includeCreatorAsArtist),
    arweaveTxIdArtwork: release.artwork_uri,
    releaseBuyToPlay: release.tracks.every((track) => !track.track.is_playable), // the release isn't playable if every track isn't playable
    tracks: release.tracks.map((track) =>
      constructTrackUploadFormValues(
        track as AllocatedTrack,
        includeCreatorAsArtist,
        release.creator.id as Address,
      ),
    ),
  };
};

export const constructInitialUploadFormValuesFromDraft = (
  release?: AllocatedDraftRelease,
  includeCreatorAsArtist = false,
): UploadFormValues => {
  if (!release) return DEFAULT_RELEASE_FORM_VALUES;

  const releaseArtwork = !release.artwork_uri
    ? ""
    : release.artwork_uri.startsWith("ar://")
      ? release.artwork_uri
      : `ar://${release.artwork_uri}`;

  // Convert the ISO string date to a Date object
  const releaseDate = release.release_date
    ? new Date(release.release_date)
    : undefined;

  const releaseVisibility = release.is_hidden_by_artist
    ? PRIVATE
    : releaseDate && releaseDate > new Date()
      ? SCHEDULED
      : PUBLIC;

  console.log("releaseTags", release.tags);
  console.log("releaseType", release.type);
  console.log("release artwork = ", releaseArtwork);

  return {
    releaseId: release.id as UUID,
    releaseArtwork,
    releaseTitle: release.title,
    releaseType: release.type
      ? (release.type as RELEASE_TYPE)
      : RELEASE_TYPE.SINGLE,
    releasePrice: release.price ? release.price.toString() : "",
    releaseGenre: release.release_genre?.name,
    releaseLabel: release.label || "",
    releaseDescription: release.description || "",
    releaseTags: release.tags,
    releaseVisibility,
    releaseDate,
    publishDate: release.publish_date
      ? new Date(release.publish_date)
      : undefined,
    releaseCollaborators: [],
    releaseSplits: release.releaseCollaborators
      ? release.releaseCollaborators?.map(toFormCollaborator)
      : [],
    releaseSplitAddress: release.payout_address
      ? release.payout_address
      : undefined,
    releaseArtists: constructReleaseArtistForm(release, includeCreatorAsArtist),
    arweaveTxIdArtwork:
      (release.artwork_uri as string | undefined) || undefined,
    releaseBuyToPlay:
      release.draft_tracks && release.draft_tracks.length > 0
        ? release.draft_tracks.every((track) => !track.draft_track?.is_playable)
        : false,
    tracks: release.draft_tracks.map((track) =>
      constructDraftTrackUploadFormValues(
        track as AllocatedTrack,
        includeCreatorAsArtist,
        release.creator?.id as Address,
      ),
    ),
  };
};

const isSupportedAudioFormat = (
  format: string,
): format is SupportedAudioFormat =>
  SUPPORTED_AUDIO_FORMATS.includes(format as SupportedAudioFormat);

export const isSupportedImageFormat = (
  format: string,
): format is SupportedImageFormat =>
  SUPPORTED_IMAGE_FORMATS.includes(format as SupportedImageFormat);

export const generateCreatorSplit = (
  user: ISession | null,
  userId: Address | null,
) => ({
  uuid: generateUUID(),
  id: userId as Address,
  name: user?.name,
  handle: user?.handle,
  percentage: "100",
  type: user?.isLabel
    ? Collaborator_Types_Enum.Other
    : Collaborator_Types_Enum.Artist,
  pictureUri: user?.avatarSrc || "",
  isCreator: true,
  isNewArtist: false,
  isEmailTaken: false,
});

export const generateArtistSplit = (
  artist: FormArtist | ArtistSearchResult,
  isNewArtist = false,
  email = "",
) => {
  const isFormArtistType = "pictureUri" in artist;
  const isArtistSearchResultType = "picture_uri" in artist;
  const pictureUri = isArtistSearchResultType
    ? artist.picture_uri || ""
    : isFormArtistType
      ? artist.pictureUri || ""
      : "";

  return {
    uuid: generateUUID(),
    id: artist.id as Address,
    name: artist.name || "",
    handle: artist.handle || "",
    email,
    pictureUri,
    percentage: "0",
    type: Collaborator_Types_Enum.Artist,
    isNewArtist,
    isEmailTaken: false,
    isCreator: false,
  } as const;
};

export const convertToFormArtist = (
  artist: ArtistSearchResult,
): FormArtist => ({
  ...artist,
  uuid: generateUUID(),
  pictureUri: artist.picture_uri || "",
});

export const getReleasePublishDate = (
  release: UploadFormValues,
  store: UploadStore,
) => {
  const { releaseDate, publishDate, releaseVisibility } = release;

  // if the publish date is already set, use that
  if (publishDate) return new Date(publishDate).toISOString();

  if ([PUBLIC, SCHEDULED].includes(releaseVisibility)) {
    // if the release date is in the past (w/ a 1hr buffer), set the publish date to now
    if (
      releaseDate &&
      new Date(releaseDate).getTime() < store.now().getTime() - 3600000
    ) {
      return store.now().toISOString();
    }
    return releaseDate?.toISOString(); // otherwise, use the existing release date
  }
  return undefined;
};

/**
 * Serializes a list of collaborators into format required by REST API
 *
 * @param {FormCollaborator[]} collaborators - The list of collaborators to serialize.
 * @returns A list of serialized collaborators.
 * @description exported from utils so it can be shared across upload and draft server actions withoout being async.
 */
export const serializeCollaborators = (
  collaborators:
    | FormCollaborator[]
    | UploadFormValues["tracks"][0]["trackSplits"],
  creatorId: Address,
) => {
  if (!collaborators) {
    return [];
  }

  return collaborators
    .filter((x) => x.id !== creatorId)
    .map((collaborator) => ({
      collaboratorId: collaborator.id,
      collaboratorType: collaborator.type,
      email: collaborator.email,
      name: collaborator.name,
      handle: collaborator.handle,
      pictureUri: collaborator.pictureUri,
    }));
};
