// Utils
import { fetchArtworkJobData, fetchAudioJobData } from "./uploadRelease";
import { fetchJobData } from "@/utils/fetchJobData";
import { makeGqlRequest } from "@/utils/requests";
import { serializeCollaborators } from "@/utils/upload";
import { getChainIdForEnv } from "@/utils/chains";

// Constants
import { RELEASE_VISIBILITY } from "@/constants/release";
import {
  CreateDraftReleaseDocument,
  CreateDraftReleaseTracksDocument,
  CreateDraftTracksDocument,
  GetDraftReleaseByIdDocument,
  GetReleasesAndTracksByShortUrlDocument,
  GetTagIdsDocument,
  UpdateDraftReleaseDocument,
  UpdateDraftTracksDocument,
} from "@/gql/types/__generated__/hasura/graphql";

// Types
import type {
  Draft_Releases_Insert_Input,
  Draft_Tracks_Insert_Input,
} from "@/gql/types/__generated__/hasura/graphql";
import type { DraftUploadFormValues } from "@/constants/forms/upload/draftUpload";
import type {
  AudioUploadData,
  TrackUploadData,
  UploadStore,
} from "./uploadRelease";
import type { FormCollaborator } from "@/constants/forms/upload/collaborators";
import type { Splits } from "@/constants/forms/upload/splits";
import type { Address } from "viem";
import type { UUID } from "@/types/misc";

export interface SaveDraftResponse {
  success: boolean;
  message?: string;
  error?: string;
  draftId?: string;
}

const DEFAULT_UPLOAD_STORE: UploadStore = {
  fetchJobData,
  // @todo : fix
  uploadToRestAPI: (_form, _releaseId, _jwt) => {
    return Promise.resolve({} as string);
  },
  now: () => new Date(),
};

const createDraftRelease = async (
  release: Draft_Releases_Insert_Input,
  jwt: string,
) => {
  try {
    const res = await makeGqlRequest({
      operation: CreateDraftReleaseDocument,
      vars: {
        release: release,
      },
      jwt,
    });

    if (res.errors) {
      console.error("Error creating draft release:", res.errors);
      return undefined;
    }

    if (!res.data) {
      console.error("No data returned from createDraftRelease");
      return undefined;
    }
    if (!res.data.insert_draft_releases_one) {
      console.error("No draft release created");
      return undefined;
    }

    const draftReleaseId = res.data.insert_draft_releases_one.id;
    return draftReleaseId;
  } catch (error) {
    console.error("Error in createDraftRelease action:", error);
  }
};

const updateDraftRelease = async (
  releaseId: UUID,
  release: Draft_Releases_Insert_Input,
  jwt: string,
) => {
  try {
    const res = await makeGqlRequest({
      operation: UpdateDraftReleaseDocument,
      vars: {
        releaseId: releaseId,
        release: release,
      },
      jwt,
    });
    if (res.errors) {
      console.error("Error updating draft release:", res.errors);
      return undefined;
    }
    if (!res.data) {
      console.error("No data returned from updateDraftRelease");
      return undefined;
    }
    if (!res.data.update_draft_releases) {
      console.error("No draft release updated");
      return undefined;
    }
    const draftReleaseId = res.data.update_draft_releases.returning[0].id;
    return draftReleaseId;
  } catch (error) {
    console.error("Error in updateDraftRelease action:", error);
  }
};

export const markDraftReleaseAsDeleted = async (
  releaseId: UUID,
  jwt: string,
) => {
  try {
    const res = await makeGqlRequest({
      operation: UpdateDraftReleaseDocument,
      vars: {
        releaseId: releaseId,
        release: {
          deleted_at: new Date().toISOString(),
        },
      },
      jwt,
    });
    if (res.errors) {
      console.error("Error marking draft release as deleted:", res.errors);
      return undefined;
    }
    if (!res.data) {
      console.error("No data returned from markDraftReleaseAsDeleted");
      return undefined;
    }
    if (!res.data.update_draft_releases) {
      console.error("No draft release marked as deleted");
      return undefined;
    }
    const draftReleaseId = res.data.update_draft_releases.returning[0].id;
    return draftReleaseId;
  } catch (error) {
    console.error("Error in markDraftReleaseAsDeleted action:", error);
  }
};

export const markDraftTracksAsDeleted = async (
  trackIds: UUID[],
  jwt: string,
) => {
  try {
    const updates = trackIds.map((trackId) => {
      const fieldsToSet = {
        deleted_at: new Date().toISOString(),
      };
      return {
        where: { id: { _eq: trackId } },
        _set: fieldsToSet,
      };
    });

    const res = await makeGqlRequest({
      operation: UpdateDraftTracksDocument,
      vars: {
        updates: updates,
      },
      jwt,
    });
    if (res.errors) {
      console.error("Error marking draft tracks as deleted:", res.errors);
      return undefined;
    }
    if (!res.data) {
      console.error("No data returned from markDraftTracksAsDeleted");
      return undefined;
    }
    if (!res.data.update_draft_tracks_many) {
      console.error("No draft tracks marked as deleted");
      return undefined;
    }
    const draftTrackIds = res.data.update_draft_tracks_many.map(
      (track) => track?.returning[0]?.id,
    );
    return draftTrackIds;
  } catch (error) {
    console.error("Error in markDraftTracksAsDeleted action:", error);
  }
};

const createDraftTracks = async (
  tracks: Draft_Tracks_Insert_Input[],
  jwt: string,
) => {
  try {
    const res = await makeGqlRequest({
      operation: CreateDraftTracksDocument,
      vars: {
        tracks: tracks,
      },
      jwt,
    });

    if (res.errors) {
      console.error("Error creating draft tracks:", res.errors);
      return undefined;
    }

    if (!res.data) {
      console.error("No data returned from createDraftTracks");
      return undefined;
    }
    if (!res.data.insert_draft_tracks) {
      console.error("No draft tracks created");
      return undefined;
    }

    const draftTrackIds = res.data.insert_draft_tracks.returning.map(
      (track) => track.id,
    );

    return draftTrackIds;
  } catch (error) {
    console.error("Error in createDraftTracks action:", error);
  }
};

const updateDraftTracks = async (
  tracks: Draft_Tracks_Insert_Input[],
  jwt: string,
) => {
  try {
    // build update array
    const updates = tracks.map((trackData) => {
      const { id, ...fieldsToSet } = trackData;
      if (!id) {
        // This case should ideally not be reached if trackInputsForDb always has an id.
        console.error(
          "Track data is missing ID for update operation:",
          trackData,
        );
        throw new Error("Track data is missing an ID, cannot perform update.");
      }
      return {
        where: { id: { _eq: id } },
        _set: fieldsToSet,
      };
    });
    const res = await makeGqlRequest({
      operation: UpdateDraftTracksDocument,
      vars: {
        updates: updates,
      },
      jwt,
    });
    if (res.errors) {
      console.error("Error updating draft tracks:", res.errors);
      return undefined;
    }
    if (!res.data) {
      console.error("No data returned from updateDraftTracks");
      return undefined;
    }
    if (!res.data.update_draft_tracks_many) {
      console.error("No draft tracks updated");
      return undefined;
    }
    const draftTrackIds = res.data.update_draft_tracks_many.map(
      (track) => track?.returning[0]?.id,
    );
    return draftTrackIds;
  } catch (error) {
    console.error("Error in updateDraftTracks action:", error);
  }
};

const createDraftReleaseTracks = async (
  releaseId: UUID,
  trackIds: UUID[],
  jwt: string,
) => {
  try {
    const res = await makeGqlRequest({
      operation: CreateDraftReleaseTracksDocument,
      vars: {
        draftReleaseTracks: trackIds.map((trackId) => ({
          draft_release_id: releaseId,
          draft_track_id: trackId,
        })),
      },
      jwt,
    });

    if (res.errors) {
      console.error("Error creating draft tracks:", res.errors);
      return undefined;
    }

    if (!res.data) {
      console.error("No data returned from createDraftTracks");
      return undefined;
    }
    if (!res.data.insert_draft_release_tracks) {
      console.error("No draft tracks created");
      return undefined;
    }

    const draftReleaseTrackIds =
      res.data.insert_draft_release_tracks.returning.map((track) => track.id);

    return draftReleaseTrackIds;
  } catch (error) {
    console.error("Error in createDraftTracks action:", error);
  }
};

export const saveDraftRelease = async (
  draftData: DraftUploadFormValues,
  userId: Address,
  jwt: string,
): Promise<SaveDraftResponse> => {
  console.log("Attempting to save draft:", JSON.stringify(draftData, null, 2));

  const isEditing = Boolean(draftData.releaseId);
  const existingDraftReleaseId = draftData.releaseId;

  try {
    let releaseGenreTagId: UUID | undefined;
    if (draftData.releaseGenre) {
      const tagIds = await fetchTagIds([draftData.releaseGenre]);
      if (tagIds && tagIds.length > 0) {
        releaseGenreTagId = tagIds[0].id;
      }
    }

    let artwork: string | undefined;
    if (draftData.releaseArtwork) {
      artwork =
        draftData.releaseArtwork === draftData.arweaveTxIdArtwork
          ? draftData.arweaveTxIdArtwork
          : await fetchArtworkJobData(
              draftData.releaseArtwork,
              jwt,
              DEFAULT_UPLOAD_STORE,
            ).then((data) => data.artworkTxId);
    }
    // biome-ignore lint/style/noParameterAssign: "acceptable here"
    draftData = await constructDraftReleaseShortURLs(
      draftData,
      isEditing,
      userId,
      jwt,
    );

    const releaseInput: Draft_Releases_Insert_Input = {
      title: draftData.releaseTitle,
      description: draftData.releaseDescription,
      label: draftData.releaseLabel,
      artwork_uri: artwork,
      genre: releaseGenreTagId,
      tags: draftData.releaseTags,
      type: draftData.releaseType,
      release_date: draftData.releaseDate?.toISOString(),
      publish_date: getDraftReleasePublishDate(draftData, DEFAULT_UPLOAD_STORE),
      price: Number.parseFloat(draftData.releasePrice ?? "0"),
      collaborators: serializeCollaboratorsForDraft(
        draftData.releaseSplits as FormCollaborator[],
        draftData.releaseArtists as FormCollaborator[],
        userId as Address,
      ),
      splits: draftData.releaseSplits,
      short_url: draftData.releaseShortUrl,
      creator_id: userId,
      chain_id: getChainIdForEnv(),
    };

    let currentDraftReleaseId: string | undefined;

    if (isEditing && existingDraftReleaseId) {
      const { creator_id, ...releaseInputForUpdate } = releaseInput;
      currentDraftReleaseId = await updateDraftRelease(
        existingDraftReleaseId,
        releaseInputForUpdate,
        jwt,
      );
    } else {
      currentDraftReleaseId = await createDraftRelease(releaseInput, jwt);
    }

    if (!currentDraftReleaseId) {
      return {
        success: false,
        error: `Failed to ${isEditing ? "update" : "create"} draft release.`,
      };
    }

    if (draftData.tracks && draftData.tracks.length > 0) {
      let finalTrackObjectsForDb: DraftTrackUploadData[];

      if (draftData.tracks.length === 1) {
        console.log("Single track detected, processing for draft release");
        const singleTrackData = { ...draftData.tracks[0] };
        singleTrackData.price = draftData.releasePrice;
        singleTrackData.title = draftData.releaseTitle; // Ensure title is copied if it's meant to match release
        singleTrackData.collaborators = draftData.releaseCollaborators;
        singleTrackData.splitAddress = draftData.releaseSplitAddress as Address;

        finalTrackObjectsForDb = await fetchDraftTracksData(
          {
            ...draftData,
            tracks: [singleTrackData],
          },
          userId as Address,
          jwt,
        );
      } else {
        finalTrackObjectsForDb = await fetchDraftTracksData(
          draftData,
          userId as Address,
          jwt,
        );
      }
      console.log("Tracks data fetched for DB:", finalTrackObjectsForDb);

      // note: only add artist_id for tracks we know we will be inserting as "new"
      // this is because artist_id is not an updated-enabled column
      const trackChainId = getChainIdForEnv();
      const trackInputsForDb = finalTrackObjectsForDb.map((track) => ({
        id: track.id,
        title: track.title,
        bpm: track.bpm,
        tags: track.tags,
        price: track.price,
        duration: track.duration,
        mime_type: track.mimeType,
        ipfs_hash_audio: !track.arweaveTxIdLosslessAudio?.startsWith("ar://")
          ? track.arweaveTxIdLosslessAudio
          : undefined,
        arweave_tx_id_lossless_audio:
          track.arweaveTxIdLosslessAudio?.startsWith("ar://")
            ? track.arweaveTxIdLosslessAudio
            : undefined,
        arweave_tx_id_compressed_audio: track.arweaveTxIdCompressedAudio,
        collaborators: track.collaborators,
        publish_date: track.publishDate,
        release_date: track.releaseDate,
        payout_address: track.payoutAddress as Address,
        is_playable: !track.buyToPlay,
        splits: track.splits,
        slug: track.slug,
        short_url: track.shortUrl,
        chain_id: trackChainId,
      }));

      let trackIdsForAssociation: string[] = [];

      if (isEditing && existingDraftReleaseId) {
        const existingReleaseData = await fetchDraftReleaseInfo(
          existingDraftReleaseId,
          jwt,
        );
        const existingTrackDbIds =
          existingReleaseData?.draft_tracks
            ?.map((dt) => dt.draft_track?.id)
            .filter((id): id is string => Boolean(id)) || [];

        const tracksToUpdate: Draft_Tracks_Insert_Input[] = [];
        const tracksToCreate: Draft_Tracks_Insert_Input[] = [];

        for (const trackInput of trackInputsForDb) {
          if (trackInput.id && existingTrackDbIds.includes(trackInput.id)) {
            tracksToUpdate.push(trackInput as Draft_Tracks_Insert_Input);
          } else {
            // add artist_id to track we are creating
            tracksToCreate.push({
              ...trackInput,
              artist_id: userId,
            } as Draft_Tracks_Insert_Input);
          }
        }

        let updatedTrackIds: (string | undefined)[] | undefined = [];
        if (tracksToUpdate.length > 0) {
          console.log(
            "Attempting to update tracks:",
            tracksToUpdate.map((t) => t.id),
          );
          updatedTrackIds = await updateDraftTracks(tracksToUpdate, jwt);
          if (!updatedTrackIds && tracksToUpdate.length > 0) {
            console.warn(
              "updateDraftTracks returned no IDs or failed for tracks:",
              tracksToUpdate.map((t) => t.id),
            );
          }
        }

        let createdTrackIds: (string | undefined)[] | undefined = [];
        if (tracksToCreate.length > 0) {
          console.log(
            "Attempting to create new tracks:",
            tracksToCreate.map((t) => t.id),
          );
          createdTrackIds = await createDraftTracks(tracksToCreate, jwt);
          if (
            !createdTrackIds ||
            (createdTrackIds.filter(Boolean).length === 0 &&
              tracksToCreate.length > 0)
          ) {
            console.warn(
              "createDraftTracks returned no IDs or failed for new tracks:",
              tracksToCreate.map((t) => t.id),
            );
          }
        }

        trackIdsForAssociation =
          createdTrackIds?.filter((id): id is string => Boolean(id)) || [];
      } else {
        // Creating a new draft
        // add artist_id to track we are creating
        const createdTrackIds = await createDraftTracks(
          trackInputsForDb.map((track) => ({ ...track, artist_id: userId })),
          jwt,
        );
        trackIdsForAssociation =
          createdTrackIds?.filter((id): id is string => Boolean(id)) || [];
        if (
          (!createdTrackIds || trackIdsForAssociation.length === 0) &&
          trackInputsForDb.length > 0
        ) {
          console.warn(
            "createDraftTracks returned no valid IDs during new draft creation.",
          );
        }
      }

      if (trackIdsForAssociation.length > 0) {
        console.log("Associating tracks with release:", trackIdsForAssociation);
        const draftReleaseTrackIds = await createDraftReleaseTracks(
          currentDraftReleaseId,
          trackIdsForAssociation,
          jwt,
        );
        if (
          !draftReleaseTrackIds ||
          (draftReleaseTrackIds.length === 0 &&
            trackIdsForAssociation.length > 0)
        ) {
          console.warn(
            "Failed to create some/all draft release track associations, or no associations were made for:",
            trackIdsForAssociation,
          );
        }
      } else if (trackInputsForDb.length > 0) {
        console.warn(
          "No track IDs were eligible for association, though tracks were processed.",
        );
      }
    }

    return {
      success: true,
      message: `Draft release ${isEditing ? "updated" : "saved"} successfully`,
      draftId: currentDraftReleaseId,
    };
  } catch (error) {
    console.error("Error in saveDraftRelease action:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

interface DraftTrackUploadData extends TrackUploadData {
  splits?: Splits;
  slug?: string;
  shortUrl?: string;
}

const fetchDraftTracksData = async (
  release: DraftUploadFormValues,
  creatorId: Address,
  jwt: string,
  store: UploadStore = DEFAULT_UPLOAD_STORE,
): Promise<DraftTrackUploadData[]> => {
  if (!release.tracks || release.tracks.length === 0) {
    throw new Error("No tracks found in the release data");
  }

  const orderedTracks = [...release.tracks].sort((a, b) => {
    if (a.order && b.order) {
      return a.order - b.order;
    }
    return 0;
  });

  const resolvedTracks: DraftTrackUploadData[] = [];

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

    const releasePublishDate = getDraftReleasePublishDate(release, store);

    resolvedTracks.push({
      ...jobData,
      bpm: t.bpm ? Number.parseFloat(t.bpm) : undefined,
      title: t.title,
      tags: t.trackTags || [],
      price: Number.parseFloat(t.price ?? "1"),
      payoutAddress: t.splitAddress,
      releaseDate: release.releaseDate?.toISOString(),
      publishDate: t.publishDate?.toISOString() ?? releasePublishDate,
      buyToPlay: t.buyToPlay,
      collaborators: serializeCollaboratorsForDraft(
        t.trackSplits as FormCollaborator[],
        t.trackArtists as FormCollaborator[],
        creatorId,
      ),
      splits: t.trackSplits,
      slug: t.slug,
      shortUrl: t.shortUrl,
    });
  }
  return resolvedTracks;
};

/**
 * Fetch tag IDs based on tag names.
 * @param tagNames array of tag name strings
 * @returns array of tag UUID strings
 */
const fetchTagIds = async (tagNames: string[]) => {
  try {
    const res = await makeGqlRequest({
      operation: GetTagIdsDocument,
      vars: {
        names: tagNames,
      },
    });

    if (res.errors) {
      console.error("Error fetching tag IDs:", res.errors);
      return undefined;
    }

    if (!res.data) {
      console.error("No data returned from fetchTagIds");
      return undefined;
    }

    if (!res.data.tags) {
      console.error("No tags found");
      return undefined;
    }

    return res.data.tags;
  } catch (error) {
    console.error("Error in fetchTagIds action:", error);
  }
};

/**
 * Get the publish date for a release.
 * @param release Release data
 * @param store Upload store
 * @returns ISO string of the publish date or undefined
 */
const getDraftReleasePublishDate = (
  release: DraftUploadFormValues,
  store: UploadStore,
) => {
  const { releaseDate, publishDate, releaseVisibility } = release;

  // if the publish date is already set, use that
  if (publishDate) return new Date(publishDate).toISOString();

  if (
    releaseVisibility &&
    [RELEASE_VISIBILITY.PUBLIC, RELEASE_VISIBILITY.SCHEDULED].includes(
      releaseVisibility,
    )
  ) {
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
 * Construct audio upload data for a track.
 * @param track Track data
 * @param jwt JWT token
 * @param store Upload store
 * @returns Audio upload data
 */
const constructAudioUploadData = async (
  track: NonNullable<DraftUploadFormValues["tracks"]>[0],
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

  if (!track.jobId) {
    throw new Error(`No jobId found for track UUID: ${track.uuid}`);
  }
  return await fetchAudioJobData(track.jobId, jwt, store);
};

/**
 * Modified from the original constructShortURLs in the rest-api
 * Constructs unique short URLs for releases + tracks
 *
 * @param draftData
 * @param isEditing
 * @returns promise containing the updated draft data
 */
const constructDraftReleaseShortURLs = async (
  draftData: DraftUploadFormValues,
  isEditing: boolean,
  artistId: Address,
  jwt: string,
): Promise<DraftUploadFormValues> => {
  const { releaseTitle } = draftData;
  const trackTitles = draftData.tracks?.map((track) => track.title);

  const existingRelease =
    isEditing && draftData.releaseId
      ? await fetchDraftReleaseInfo(draftData.releaseId, jwt)
      : undefined;

  const baseSlugMap = new Map(
    trackTitles?.map((title) => [
      title,
      constructSlug(title.normalize("NFKD"), true),
    ]),
  );

  const shortReleaseSlug = constructSlug(releaseTitle.normalize("NFKD"), false);

  const res = await fetchReleasesAndTracksByShortURL(
    artistId,
    [shortReleaseSlug],
    Array.from(baseSlugMap.values()),
    jwt,
  );

  const releaseShortUrls = res?.releaseShortUrls;
  const trackShortUrls = res?.trackShortUrls;

  if (
    isEditing &&
    existingRelease?.title === draftData.releaseTitle &&
    existingRelease.short_url
  ) {
    // re-use release short_url when editing and title is the same
    draftData.releaseShortUrl = existingRelease.short_url;
  } else if (releaseShortUrls?.has(shortReleaseSlug)) {
    // create new
    const timestamptedReleaseSlug = constructSlug(
      releaseTitle.normalize("NFKD"),
      true,
    );
    draftData.releaseShortUrl = timestamptedReleaseSlug;
  } else {
    draftData.releaseShortUrl = shortReleaseSlug;
  }

  // handle track short_urls

  const assignedTrackShortUrls = new Set<string>();

  if (draftData.tracks) {
    for (const track of draftData.tracks) {
      // use existing track data here if available. query based on id if present
      const existingTrack = existingRelease?.draft_tracks.find(
        (x) => x.draft_track?.id === track.trackId,
      );
      if (isEditing && existingTrack?.draft_track?.title === track.title) {
        // should be existing track here
        if (existingTrack.draft_track?.short_url) {
          track.shortUrl = existingTrack.draft_track.short_url;
        }
        if (existingTrack.draft_track?.slug) {
          track.slug = existingTrack.draft_track.slug;
        }
      } else {
        // handle new tracks or change of title
        const baseSlug = baseSlugMap.get(track.title);
        if (!baseSlug) {
          throw new Error(`No base slug found for track title: ${track.title}`);
        }
        const timestampedSlug = constructSlug(
          track.title.normalize("NFKD"),
          true,
        );

        if (
          !trackShortUrls?.has(baseSlug) &&
          !assignedTrackShortUrls.has(baseSlug)
        ) {
          // if the base slug is not in the existing short urls, use it
          track.shortUrl = baseSlug;
          assignedTrackShortUrls.add(baseSlug);
        } else {
          // generate new unique slug and ensure it doesn't conflict with existing short urls
          let uniqueSlug = timestampedSlug;
          while (
            trackShortUrls?.has(uniqueSlug) ||
            assignedTrackShortUrls.has(uniqueSlug)
          ) {
            uniqueSlug = constructSlug(track.title.normalize("NFKD"), true);
          }
          track.shortUrl = uniqueSlug;
          assignedTrackShortUrls.add(uniqueSlug);
        }

        // set track slug to timestampedSlug
        track.slug = timestampedSlug;
      }
    }
  }

  return draftData;
};

const fetchReleasesAndTracksByShortURL = async (
  artistId: Address,
  releaseShortURLs: string[],
  trackShortURLs: string[],
  jwt: string,
) => {
  try {
    const res = await makeGqlRequest({
      operation: GetReleasesAndTracksByShortUrlDocument,
      vars: {
        artist_id: artistId,
        releaseShortUrls: releaseShortURLs,
        trackShortUrls: trackShortURLs,
      },
      jwt,
    });

    if (res.errors) {
      console.error("Error fetching tag IDs:", res.errors);
      return undefined;
    }

    if (!res.data) {
      console.error("No data returned from fetchTagIds");
      return undefined;
    }

    // merge short_urls from non-draft/draft tables
    const allReleaseShortUrls = new Set<string>();
    for (const r of res.data.releases) {
      allReleaseShortUrls.add(r.short_url);
    }
    if (res.data.draft_releases) {
      for (const dr of res.data.draft_releases) {
        if (dr.short_url) {
          allReleaseShortUrls.add(dr.short_url);
        }
      }
    }

    const allTrackShortUrls = new Set<string>();
    for (const t of res.data.tracks) {
      allTrackShortUrls.add(t.short_url);
    }
    if (res.data.draft_tracks) {
      for (const dt of res.data.draft_tracks) {
        if (dt.short_url) {
          allTrackShortUrls.add(dt.short_url);
        }
      }
    }

    return {
      trackShortUrls: allTrackShortUrls,
      releaseShortUrls: allReleaseShortUrls,
    };
  } catch (error) {
    console.error("Error in fetchTagIds action:", error);
  }
};

const fetchDraftReleaseInfo = async (releaseId: UUID, jwt: string) => {
  try {
    const res = await makeGqlRequest({
      operation: GetDraftReleaseByIdDocument,
      vars: {
        draftReleaseId: releaseId,
      },
      jwt,
    });

    if (res.errors) {
      console.error("Error fetching draft release info:", res.errors);
      return undefined;
    }

    if (!res.data) {
      console.error("No data returned from fetchDraftReleaseInfo");
      return undefined;
    }

    return res.data.draft_releases[0];
  } catch (error) {
    console.error("Error in fetchDraftReleaseInfo action:", error);
  }
};

const constructSlug = (text: string, addDate = false) => {
  let slug = text
    .trim()
    .replace(/[\W_]+/g, "-")
    .toLowerCase();

  // Remove any trailing hyphens
  slug = slug.replace(/-+$/, "");

  if (addDate) {
    slug = `${slug}-${Math.floor(Date.now() / 1000)}`;
  }

  return slug;
};

const serializeCollaboratorsForDraft = (
  splits: FormCollaborator[],
  artists: FormCollaborator[],
  creatorId: Address,
) => {
  const collaborators = serializeCollaborators(splits, creatorId);
  for (const artist of artists || []) {
    if (!collaborators.some((x) => x.collaboratorId === artist.id)) {
      collaborators.push(...serializeCollaborators([artist], creatorId));
    }
  }
  return collaborators;
};
