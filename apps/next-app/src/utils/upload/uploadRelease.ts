// Constants
import {
  createSingleTrackUploadFormSchema,
  createUploadFormSchema,
} from "@/constants/forms/upload/upload";
import { REST_API_DOWN } from "@/constants/errors";

// Utils
import {
  collectAndStoreSplits,
  storeSplits,
  getExistingSplits,
  getSplitsForRelease,
  type SplitsStore,
} from "@/actions/splits";
import { generateSalt } from "@/utils/splits";
import { captureException, setContext } from "@sentry/nextjs";
import { fetchJobData } from "@/utils/fetchJobData";
import { getChainIdForEnv } from "@/utils/chains";
import { getReleasePublishDate } from "@/utils/upload";
import { z } from "zod";
import { serializeCollaborators } from "@/utils/upload";
import { markDraftReleaseAsDeleted, markDraftTracksAsDeleted } from "./drafts";

// Constants
import { IS_PROD_ENV } from "@/constants/env";
import { RELEASE_TYPE, RELEASE_VISIBILITY } from "@/constants/release";
const { PUBLIC, SCHEDULED } = RELEASE_VISIBILITY;

// Types
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import type { TrackSchema } from "@/constants/forms/upload/tracks";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { FormCollaborator } from "@/constants/forms/upload/collaborators";
import type { generateCompositeSplitArgs } from "@/utils/splits";
import type { JobType } from "@/types/jobs";
import type { Address } from "viem";
import type {
  AudioUploadData,
  ArtworkUploadData,
  UploadStore,
  UploadReleaseResponse,
} from "@/types/upload";

// Re-export types for backwards compatibility
export type {
  AudioUploadData,
  ArtworkUploadData,
  UploadStore,
  UploadReleaseResponse,
};

// TODO: create doppler variables in catalog-radio (preview, prod)
const SECRET_KEY = process.env.UPLOAD_SECRET_KEY || "test";
const REST_API_URL = process.env.REST_API_URL;

// Lazy getter to avoid importing server-only module at module load time
const getDefaultSplitsStore = async (): Promise<SplitsStore> => {
  const { determineSplitAddress } = await import("@/utils/api/splits");
  return {
    determineSplitAddress,
    storeSplits,
    getExistingSplits,
    getSplitsForRelease,
    generateSalt,
  };
};

export type TrackFormValue = TrackSchema;

/**
 * Interface representing the job data merged with the track data
 * Used directly in the form for /uploadRelease
 * Utilizes naming/type-scheme required by backend endpoint
 */
export type TrackUploadData = AudioUploadData & {
  title: string;
  price: number;
  tags: string[];
  bpm?: number;
  releaseDate?: string;
  publishDate?: string;
  buyToPlay?: boolean;
  collaborators: {
    collaboratorId: Address;
    collaboratorType: string;
    email?: string;
    name?: string;
    handle?: string;
  }[];
  payoutAddress?: string; // if missing, endpoint will automatically set to user id
};

export const DEFAULT_UPLOAD_STORE: UploadStore = {
  fetchJobData,
  uploadToRestAPI,
  now: () => new Date(),
};

/**
 * returns the validation schema, based on the nnumber of tracks
 * @param {UploadFormValues} release - release to get schema for
 * @returns zod schema for the release
 */
const getReleaseSchema = (release: UploadFormValues, isLabel: boolean) => {
  const isSingleTrack = release.tracks.length === 1;
  return isSingleTrack
    ? createSingleTrackUploadFormSchema(isLabel, isSingleTrack)
    : createUploadFormSchema(
        isLabel,
        isSingleTrack,
        release.releaseType === RELEASE_TYPE.COMPILATION,
      );
};

/**
 * copies over release-level fields into the track
 *
 * @param {UploadFormValues} release - the release to enforce
 * @param {TrackFormValue} track - the track to enforce
 */
const copySingleReleaseToTrack = (
  release: UploadFormValues,
  track: TrackFormValue,
) => {
  track.price = release.releasePrice;
  track.title = release.releaseTitle;
  track.collaborators = release.releaseCollaborators;
  track.trackSplits = release.releaseSplits;

  // TODO - is this correct? we might be generating split addresses in collectAndStoreSplits
  track.splitAddress = release.releaseSplitAddress as Address;
};

/**
 * Fetches the audio job data based on the given job ID and JWT.
 *
 * @param {string} jobId - The ID of the job to fetch data for.
 * @param {string} jwt - The JSON Web Token for authentication.
 * @returns {Promise<AudioUploadData >} A promise that resolves to the audio upload data (throws if not found)
 */
export const fetchAudioJobData = async (
  jobId: string,
  jwt: string,
  store: UploadStore = DEFAULT_UPLOAD_STORE,
): Promise<AudioUploadData> => {
  try {
    const json = await store.fetchJobData<AudioUploadData>(
      jobId,
      "UploadAudio",
      jwt,
    );
    return {
      arweaveTxIdLosslessAudio: json.arweaveTxIdLosslessAudio,
      arweaveTxIdCompressedAudio: json.arweaveTxIdCompressedAudio,
      duration: json.duration,
      mimeType: json.mimeType,
    };
  } catch (_error) {
    throw new Error(`Error fetching audio job data ${jobId}`);
  }
};

/**
 * Fetches the audio job data based on the given job ID and JWT.
 *
 * @param {string} jobId - The ID of the job to fetch data for.
 * @param {string} jwt - The JSON Web Token for authentication.
 * @returns {Promise<ArtworkUploadData >} A promise that resolves to the artwork upload data (throws if not found)
 */
export const fetchArtworkJobData = async (
  jobId: string,
  jwt: string,
  store: UploadStore = DEFAULT_UPLOAD_STORE,
): Promise<ArtworkUploadData> => {
  try {
    const json = await store.fetchJobData<ArtworkUploadData>(
      jobId,
      "UploadArtwork",
      jwt,
    );
    return {
      artworkMimeType: json.artworkMimeType,
      artworkTxId: json.artworkTxId,
    };
  } catch (_e) {
    throw new Error(`Error fetching audio job data ${jobId}`);
  }
};

/**
 * Constructs the artwork upload data for a track
 * @param {string} arweaveTxIdArtwork - the arweave transaction ID of the artwork
 * @returns {ArtworkUploadData} The artwork upload data
 */
const constructArtworkData = (
  arweaveTxIdArtwork: string,
): ArtworkUploadData => {
  return {
    artworkTxId: arweaveTxIdArtwork,
    artworkMimeType: "image/jpeg",
  };
};

/**
 * Constructs the audio upload data for a track
 * @param {UploadFormValues["tracks"][0]} track - the track to construct the audio upload data for
 * @param {string} jwt - The JSON Web Token for authentication.
 * @returns {Promise<AudioUploadData>} A promise that resolves to the audio upload data
 */
const constructAudioUploadData = async (
  track: UploadFormValues["tracks"][0],
  jwt: string,
  store: UploadStore,
): Promise<AudioUploadData> => {
  if (
    track.arweaveTxIdLosslessAudio &&
    track.arweaveTxIdCompressedAudio &&
    track.mimeType &&
    track.duration
  ) {
    return {
      arweaveTxIdLosslessAudio: track.arweaveTxIdLosslessAudio,
      arweaveTxIdCompressedAudio: track.arweaveTxIdCompressedAudio,
      mimeType: track.mimeType,
      duration: track.duration,
      id: track.uuid,
    };
  }
  return await fetchAudioJobData(track.jobId, jwt, store);
};

/**
 * Fetches job data for each track in a release
 *
 * @param {UploadFormValues} release - the deserialized release to upload
 * @param {string} jwt - The JSON Web Token for authentication.
 * @returns {Promise<TrackUploadData[]>} list of tracks with job data
 */
export const fetchTracksData = async (
  release: UploadFormValues,
  creatorId: Address,
  jwt: string,
  store: UploadStore = DEFAULT_UPLOAD_STORE,
): Promise<TrackUploadData[]> => {
  const orderedTracks = [...release.tracks].sort((a, b) => a.order - b.order);
  const resolvedTracks: TrackUploadData[] = [];

  for (const t of orderedTracks) {
    if (!t.jobId && !t.arweaveTxIdLosslessAudio) {
      throw new Error(`No jobId or arweave data for track UUID: ${t.uuid}`);
    }

    const jobData: AudioUploadData = await constructAudioUploadData(
      t,
      jwt,
      store,
    );

    if (!jobData) {
      throw new Error(`Failed to fetch uploadCRAudio data for: ${t.jobId}`);
    }

    const releasePublishDate = getReleasePublishDate(release, store);

    resolvedTracks.push({
      ...jobData,
      bpm: t.bpm ? Number.parseFloat(t.bpm) : undefined,
      title: t.title,
      tags: t.trackTags || [],
      price: Number.parseFloat(t.price),
      payoutAddress: t.splitAddress,
      releaseDate: release.releaseDate?.toISOString(),
      publishDate: t.publishDate?.toISOString() ?? releasePublishDate,
      buyToPlay: t.buyToPlay,
      collaborators: serializeCollaborators(
        t.trackSplits || t.collaborators,
        creatorId,
      ),
    });
  }
  return resolvedTracks;
};

/**
 * Constructs formData to be send to catalog-rest-api
 *
 * @param {UploadFormValues} release - the deserialized release to upload
 * @param {TrackUploadData} tracks - tracks to upload
 * @param {ArtworkUploadData} artwork - artwork data to upload
 * @returns {FormData} form data to send to catalog-rest-api
 */
const constructFormData = (
  release: UploadFormValues,
  tracks: TrackUploadData[],
  artwork: ArtworkUploadData,
  creatorId: Address,
  store: UploadStore,
): FormData => {
  const form = new FormData();
  form.append("chainId", getChainIdForEnv().toString());
  form.append("title", release.releaseTitle);
  form.append("description", release.releaseDescription || "");
  form.append("type", release.releaseType || "");
  form.append("price", release.releasePrice.toString());
  form.append("tags", JSON.stringify(release.releaseTags));
  form.append(
    "tracks",
    JSON.stringify(tracks.map((track, i) => ({ ...track, order: i + 1 }))),
  );
  form.append("artworkTxId", artwork.artworkTxId);
  form.append("artworkMimeType", artwork.artworkMimeType);

  // Convert scheduled to public
  if (release.releaseVisibility === SCHEDULED) {
    form.append("releaseVisibility", PUBLIC);
  } else {
    form.append("releaseVisibility", release.releaseVisibility);
  }

  const releaseDate = release.releaseDate
    ? new Date(release.releaseDate).toISOString()
    : store.now().toISOString();

  const publishDate = getReleasePublishDate(release, store);

  // note: actually need to cross reference releaseArtists
  form.append(
    "collaborators",
    JSON.stringify(
      serializeCollaborators(collectReleaseCollaborators(release), creatorId),
    ),
  );

  if (release.releaseGenre) {
    form.append("genre", release.releaseGenre);
  }
  if (release.releaseLabel) {
    form.append("label", release.releaseLabel);
  }
  if (release.releaseId) {
    form.append("releaseId", release.releaseId);
  }
  if (release.releaseSplitAddress) {
    form.append("releasePayoutAddress", release.releaseSplitAddress);
  }
  if (release.releaseDate) {
    form.append("releaseDate", releaseDate);
  } else {
    // choose 15 minutes ago to account for skew between hasura permissions and db insertion
    const releaseDate = new Date(store.now().getTime() - 900000).toISOString();
    form.append("releaseDate", releaseDate);
  }

  if (publishDate) form.append("publishDate", publishDate);
  return form;
};

/**
 * collects all collaborators across tracks of a release
 * @param release - release to collect collaborators from
 * @return list of all collaborators of a release
 * */
const collectReleaseCollaborators = (
  release: UploadFormValues,
): FormCollaborator[] => {
  const collaborators: FormCollaborator[] = [];
  for (const track of release.tracks) {
    const splits = track.trackSplits || track.collaborators || [];
    for (const collaborator of splits) {
      const id = collaborator.id;
      if (!collaborators.some((x) => x.id === id)) {
        collaborators.push(collaborator);
      }
    }
  }
  if (release.releaseArtists) {
    for (const collaborator of collaborators) {
      if (!release.releaseArtists.some((x) => x.id === collaborator.id)) {
        // collected collaborator is not present as a release artist
        // so mark them as "other"
        collaborator.type = Collaborator_Types_Enum.Other;
      }
    }
  }
  return collaborators;
};

type JobId = string;

/**
 * uploads form to the catalog-rest-api endpoint for uploading
 *
 * @param {FormData} form - the release to be uploaded
 * @returns {Promise<JobId>} the jobId associated with the upload, if successful
 * @throws {Error} if upload fails for any reason
 */
async function uploadToRestAPI(
  form: FormData,
  releaseId: string | undefined,
  jwt: string,
  isDraft?: boolean,
): Promise<JobId> {
  const endpoint = releaseId && !isDraft ? "editRelease" : "uploadRelease";
  const response = await fetch(`${REST_API_URL}/api/v2/${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${jwt}`,
      "X-Secret-Key": SECRET_KEY as string,
    },
    body: form,
  });

  if (!response.ok) {
    if (response.status === 400) {
      const res = await response.json();
      throw new Error(res.errorCode || res.error);
    }

    throw new Error(REST_API_DOWN);
  }

  const data = await response.json();
  return data.jobId;
}

/**
 * validates and uploads a release to catalog-rest-api
 *
 * @param {UploadFormValues} release - the release to be uploaded
 * @param {Address} creatorId - the uploader's wallet address
 * @param {string} jwt - JSON web token of user
 * @param {boolean} isDraft - whether the release is a draft
 * @param {string} draftId - the optional draftId of the release, if applicable
 * @returns {UploadReleaseResponse} response of uploadRelease action
 */
export const uploadRelease = async (
  release: UploadFormValues,
  isLabel: boolean,
  creatorId: Address,
  releaseCompositeArgs: ReturnType<typeof generateCompositeSplitArgs> | null,
  jwt: string,
  isDraft = false,
  draftId?: string,
  store = DEFAULT_UPLOAD_STORE,
  splitsStore?: SplitsStore,
): Promise<UploadReleaseResponse> => {
  try {
    // validate against zod-schema
    await getReleaseSchema(release, isLabel).parseAsync(release);

    const resolvedSplitsStore = splitsStore ?? (await getDefaultSplitsStore());
    release = await collectAndStoreSplits(
      release,
      creatorId,
      releaseCompositeArgs,
      jwt,
      resolvedSplitsStore,
    );

    if (release.tracks.length === 1) {
      copySingleReleaseToTrack(release, release.tracks[0]);
    }
    const tracks = await fetchTracksData(release, creatorId, jwt, store);
    const artwork =
      release.releaseArtwork === release.arweaveTxIdArtwork
        ? constructArtworkData(release.arweaveTxIdArtwork)
        : await fetchArtworkJobData(release.releaseArtwork, jwt, store);

    const form = constructFormData(release, tracks, artwork, creatorId, store);
    const jobId = await store.uploadToRestAPI(
      form,
      release.releaseId,
      jwt,
      isDraft,
    );

    if (isDraft && draftId) {
      const _removeDraftRes = await markDraftReleaseAsDeleted(draftId, jwt);

      if (release.tracks && release.tracks.length > 0) {
        const _removeTracksRes = await markDraftTracksAsDeleted(
          release.tracks.map((track) => track.uuid),
          jwt,
        );
      }
    }

    !IS_PROD_ENV && console.log("upload successful: job id=", jobId);

    return { success: true, data: { jobId } };
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error("errors=", error.issues);
      // pass validation errors back to frontend
      return { success: false, error: error.issues };
    }
    setContext("uploadRelease", {
      creatorId,
      isLabel,
      release,
      releaseCompositeArgs,
    });
    captureException(error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unknown error uploading release" };
  }
};
