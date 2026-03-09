// Hooks
import {
  createContext,
  useContext,
  type ReactNode,
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { useWatch, useFormContext } from "react-hook-form";
import { usePageName } from "@/hooks/usePageName";
import { useUser } from "@/store/UserContext";

// Constants
import {
  MAX_ARTISTS_PER_TRACK_FOR_LABEL,
  MAX_ARTISTS_PER_TRACK_FOR_ARTIST,
} from "@/constants/forms/minMax";
import { DEFAULT_SPLIT } from "@/constants/forms/upload/splits";
import { RELEASE_EDIT_PAGE } from "@/constants/mixpanel";
import { RELEASE_TYPE } from "@/constants/release";

// Utils
import {
  convertToFormArtist,
  generateArtistSplit,
  generateCreatorSplit,
} from "@/utils/upload";
import { captureException, setContext } from "@sentry/nextjs";
import { generateUserIdFromEmail } from "@/utils/api/users";
import { generateUUID } from "@/utils/id";
import { isEmail } from "@/utils/strings";
import { streamJobProgress } from "@/utils/streamJobProgress";
import { fetchJobData } from "@/utils/fetchJobData";
import { toast } from "sonner";

// Types
import type {
  Control,
  UseFormGetValues,
  UseFormSetValue,
} from "react-hook-form";
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { ArtistSearchResult, FormArtist } from "@/types/users";
import type { Split } from "@/constants/forms/upload/splits";
import type { UUID } from "@/types/misc";
import type { Address } from "viem";
import type { UploadProfilePictureJobData } from "@/types/jobs";

type HandleArtistChangeArgs = {
  newAddedArtists: ArtistSearchResult[];
  currentArtists: FormArtist[];
  searchResults: ArtistSearchResult[] | undefined;
  trackId?: UUID;
  skipRemoval?: boolean;
};

type HandleArtistChangesResponse =
  | {
      success: true;
      error?: never;
    }
  | {
      error: string;
      success: false;
    };

type ArtistsAndSplitsContextType = {
  newArtists: ArtistSearchResult[];
  pendingAvatarUploads: Record<string, boolean>;
  handleArtistChanges: (
    args: HandleArtistChangeArgs,
  ) => Promise<HandleArtistChangesResponse>;
  removeReleaseArtist: (artistId: Address | UUID) => void;
  addNewArtist: (artist: ArtistSearchResult, trackId?: UUID) => void;
  generateNewArtistWithEmail: (
    artist: ArtistSearchResult,
  ) => Promise<ArtistSearchResult>;
  removeTrackArtist: (artistId: Address | UUID, trackId: UUID) => void;
  updateArtistEmail: (artistId: Address | UUID, email: string) => Promise<void>;
  addCollaboratorSplit: (trackId?: UUID) => void;
  addPendingAvatarUpload: (jobId: string, artistId: Address | UUID) => void;
} | null;

const ArtistsAndSplitsContext =
  createContext<ArtistsAndSplitsContextType>(null);

export const ArtistsAndSplitsProvider = ({
  children,
  control,
  isLabel,
  setValue,
  getValues,
}: {
  children: ReactNode;
  control: Control<UploadFormValues>;
  isLabel: boolean;
  setValue: UseFormSetValue<UploadFormValues>;
  getValues: UseFormGetValues<UploadFormValues>;
}) => {
  const { session, userId, jwt } = useUser();
  const page = usePageName();
  const isEditPage = page === RELEASE_EDIT_PAGE;

  const [isFormInitialized, setIsFormInitialized] = useState(!isEditPage);
  const initialEditRender = useRef(isEditPage);

  const tracks = useWatch({ control, name: "tracks" });
  const releaseType = useWatch({ control, name: "releaseType" });
  const [newArtists, setNewArtists] = useState<ArtistSearchResult[]>([]);
  const [pendingAvatarUploads, setPendingAvatarUploads] = useState<
    Record<string, boolean>
  >({});
  const previousTracks = useRef<typeof tracks>([]);
  const previousTrackCount = useRef(tracks.length);
  const isAutoUpdating = useRef(false);
  const releaseTypeRef = useRef(releaseType);

  const MAX_TRACK_ARTISTS = isLabel
    ? MAX_ARTISTS_PER_TRACK_FOR_LABEL
    : MAX_ARTISTS_PER_TRACK_FOR_ARTIST;

  const {
    trigger,
    formState: { isSubmitted },
  } = useFormContext<UploadFormValues>();

  // Initialize form when release data is loaded
  useEffect(() => {
    if (isEditPage && initialEditRender.current) {
      initialEditRender.current = false;
      // Store the initial track states
      previousTracks.current = tracks;
      previousTrackCount.current = tracks.length;
      setIsFormInitialized(true);
    }
  }, [isEditPage, tracks]);

  const clearReleaseArtists = (useLabelForTrackArtist: boolean) => {
    // compilations have no releaseArtists -- only the label owner can be the artist
    const releaseArtists = getValues("releaseArtists") || [];
    const releaseArtistIdsToRemove = releaseArtists.map((x) => x.id);
    const tracks = getValues("tracks");
    if (tracks.length === 1) {
      setValue("tracks.0.trackArtists", []);
      setValue("tracks.0.trackSplits", []);
      // NOTE: useDetectReleaseType will automatically switch this to a Single
      return;
    }

    // Otherwise, we must clear the rest of the form of any references to any releaseArtists
    const removeReleaseArtistsFromField = (key: keyof UploadFormValues) => {
      const values = (getValues(key) || []) as Split[];
      const withoutReleaseArtists = values.filter(
        (x) => !releaseArtistIdsToRemove.includes(x.id) && x.id !== userId,
      );
      setValue(key, withoutReleaseArtists);
    };

    for (let i = 0; i < tracks.length; i++) {
      const trackSplitsKey =
        `tracks.${i}.trackSplits` as keyof UploadFormValues;
      const trackArtistsKey =
        `tracks.${i}.trackArtists` as keyof UploadFormValues;
      if (useLabelForTrackArtist) {
        const split = generateCreatorSplit(session, userId);
        setValue(trackSplitsKey, [split]);
        setValue(trackArtistsKey, [
          {
            ...split,
            name: split.name as string,
            handle: split.handle as string,
          },
        ]);
      } else {
        removeReleaseArtistsFromField(trackArtistsKey);
        removeReleaseArtistsFromField(trackSplitsKey);
      }
    }

    removeReleaseArtistsFromField("releaseSplits");

    setValue("releaseArtists", []);
  };

  // When release type changes (while a label), we must clear out any releaseArtists
  // and corresponding trackSplits/trackArtists
  // biome-ignore lint/correctness/useExhaustiveDependencies: fetching directly from form
  useEffect(() => {
    const releaseTypeChangedFromCompilation =
      releaseType !== releaseTypeRef.current &&
      releaseTypeRef.current === RELEASE_TYPE.COMPILATION;
    if (
      session?.isLabel &&
      (releaseType === RELEASE_TYPE.COMPILATION ||
        releaseTypeChangedFromCompilation)
    ) {
      clearReleaseArtists(releaseType === RELEASE_TYPE.COMPILATION);
    }
    releaseTypeRef.current = releaseType;
  }, [session, releaseType, tracks.length]);

  const handleTrackCountChange = () => {
    if (
      !tracks ||
      !session?.jwt ||
      !isFormInitialized ||
      (isEditPage && initialEditRender.current)
    )
      return;

    isAutoUpdating.current = true;

    // * Going from multiple tracks to single track
    if (tracks.length === 1 && previousTrackCount.current > 1) {
      const currentTrackArtists = getValues("tracks.0.trackArtists") || [];
      const currentTrackSplits = getValues("tracks.0.trackSplits") || [];

      // * Update release level with current track artists and splits
      // * Preserve all splits including collaborators
      setValue("releaseArtists", [...currentTrackArtists]);
      setValue("releaseSplits", [
        ...(currentTrackSplits.length
          ? currentTrackSplits.map((split) => {
              // Preserve email for new artists
              if (split.isNewArtist) {
                const existingArtist = newArtists.find(
                  (na) => na.id === split.id,
                );
                return {
                  ...split,
                  email: existingArtist?.email || split.email,
                };
              }
              return split;
            })
          : [generateCreatorSplit(session, userId)]),
      ]);
    }
    // * Going from single to multiple tracks
    else if (tracks.length >= 2 && previousTrackCount.current <= 1) {
      const currentReleaseArtists = getValues("releaseArtists") || [];

      // * First sync to all tracks - only sync Artist type splits
      for (const [index] of tracks.entries()) {
        // * Get existing track data first
        const existingTrackArtists =
          getValues(`tracks.${index}.trackArtists`) || [];
        const existingTrackSplits =
          getValues(`tracks.${index}.trackSplits`) || [];

        // * If track already has data, preserve it
        if (existingTrackArtists.length > 0) {
          // * Ensure creator split exists
          if (!existingTrackSplits.some((split) => split.id === userId)) {
            setValue(`tracks.${index}.trackSplits`, [
              generateCreatorSplit(session, userId),
              ...existingTrackSplits,
            ]);
          }
          continue;
        }

        if (currentReleaseArtists.length <= MAX_TRACK_ARTISTS) {
          setValue(`tracks.${index}.trackArtists`, [...currentReleaseArtists]);

          // * Get existing track splits if they exist
          const existingCollaborators = existingTrackSplits.filter(
            (split) =>
              split.type === Collaborator_Types_Enum.Other &&
              split.id !== userId, // * Exclude creator split
          );

          setValue(`tracks.${index}.trackSplits`, [
            // * First add creator split
            generateCreatorSplit(session, userId),
            // * Keep existing collaborators
            ...existingCollaborators,
          ]);
        }
      }
    }
    previousTrackCount.current = tracks.length;
    isAutoUpdating.current = false;
  };

  // * Update previousTrackCount if track count changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    if (
      tracks?.length !== previousTrackCount.current &&
      isFormInitialized &&
      !(isEditPage && initialEditRender.current)
    ) {
      handleTrackCountChange();
    }
  }, [tracks?.length, isFormInitialized, isEditPage]);

  // * Sync artists and splits to new tracks
  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    if (
      !tracks ||
      !session?.jwt ||
      !isFormInitialized ||
      (isEditPage && initialEditRender.current)
    )
      return;

    const currentReleaseArtists = getValues("releaseArtists") || [];
    const currentReleaseSplits = getValues("releaseSplits") || [];

    // * Find new tracks by comparing with previous tracks
    const newTracks = tracks.filter(
      (track) =>
        !previousTracks.current.some(
          (prevTrack) => prevTrack.uuid === track.uuid,
        ),
    );

    // Update previous tracks reference
    previousTracks.current = tracks;

    // * Only proceed if we have new tracks to sync
    if (newTracks.length === 0) {
      handleTrackCountChange();
      return;
    }

    // * Sync to each new track
    for (const [index, track] of tracks.entries()) {
      // * Only sync to new tracks
      if (!newTracks.some((newTrack) => newTrack.uuid === track.uuid)) continue;

      // Skip if track already has artists or splits and we're in edit mode
      const existingTrackArtists =
        getValues(`tracks.${index}.trackArtists`) || [];
      const existingTrackSplits =
        getValues(`tracks.${index}.trackSplits`) || [];
      if (
        isEditPage &&
        (existingTrackArtists.length > 0 || existingTrackSplits.length > 0)
      )
        continue;

      if (currentReleaseArtists.length <= MAX_TRACK_ARTISTS) {
        // * Get existing track data
        const existingTrackArtists =
          getValues(`tracks.${index}.trackArtists`) || [];
        const existingTrackSplits =
          getValues(`tracks.${index}.trackSplits`) || [];

        // * Only add artists that aren't already in the track
        const artistsToAdd = currentReleaseArtists.filter(
          (artist) =>
            !existingTrackArtists.some((existing) => existing.id === artist.id),
        );

        setValue(`tracks.${index}.trackArtists`, [
          ...existingTrackArtists,
          ...artistsToAdd,
        ]);

        const hasCreatorSplit = existingTrackSplits.some(
          (split) => split.id === userId,
        );

        // * Keep existing splits and add new ones for added artists
        setValue(`tracks.${index}.trackSplits`, [
          // * split is first
          ...(hasCreatorSplit ? [] : [generateCreatorSplit(session, userId)]),
          // * Keep existing splits
          ...existingTrackSplits,
          // * Add splits for new artists
          ...currentReleaseSplits
            .filter(
              (split) =>
                split.id !== userId && // * Exclude creator split
                split.type === Collaborator_Types_Enum.Artist && // * Only sync artist splits
                !existingTrackSplits.some(
                  (existing) => existing.id === split.id,
                ), // * Don't add if already exists
            )
            .map((split) => {
              const isNewArtist = newArtists.some((na) => na.id === split.id);
              const email = isNewArtist
                ? newArtists.find((na) => na.id === split.id)?.email ||
                  split.email
                : split.email;

              return {
                ...split,
                isNewArtist,
                email,
              };
            }),
        ]);
      }
    }
  }, [tracks, session, isFormInitialized, isEditPage, userId]);

  /**
   * Adds an artist at the release level and syncs them to all tracks that have available slots
   * @param artist - The artist to add to the release and tracks
   */
  const addExistingReleaseArtist = async (artist: ArtistSearchResult) => {
    const currentReleaseArtists = getValues("releaseArtists") || [];
    const currentReleaseSplits = getValues("releaseSplits") || [];

    // * Prevent duplicates at release level
    if (currentReleaseArtists.some((a) => a.id === artist.id)) return;

    const formArtist = convertToFormArtist(artist);
    const isNewArtist = newArtists.some((na) => na.id === artist.id);

    // * Update release level - ensure creator split exists
    setValue("releaseArtists", [...currentReleaseArtists, formArtist]);
    setValue("releaseSplits", [
      ...(currentReleaseSplits.length
        ? currentReleaseSplits
        : [generateCreatorSplit(session, userId)]),
      generateArtistSplit(formArtist),
    ]);

    // * Sync to tracks if they have an available slot
    if (!tracks) return;

    for (const [index] of tracks.entries()) {
      const currentTrackArtists =
        getValues(`tracks.${index}.trackArtists`) || [];
      const currentTrackSplits = getValues(`tracks.${index}.trackSplits`) || [];

      // * Check for both max artists limit and duplicates before adding to track
      if (
        currentTrackArtists.length < MAX_TRACK_ARTISTS &&
        !currentTrackArtists.some((a) => a.id === artist.id)
      ) {
        setValue(`tracks.${index}.trackArtists`, [
          ...currentTrackArtists,
          formArtist,
        ]);

        const existingSplitIndex = currentTrackSplits.findIndex(
          (split) => split.id === artist.id,
        );

        if (existingSplitIndex !== -1) {
          // * Override the existing split while preserving the array order
          const updatedSplits = [...currentTrackSplits];
          updatedSplits[existingSplitIndex] = generateArtistSplit(
            formArtist,
            isNewArtist,
            artist.email,
          );
          setValue(`tracks.${index}.trackSplits`, updatedSplits);
        } else {
          // Add new split
          setValue(`tracks.${index}.trackSplits`, [
            ...(currentTrackSplits.length
              ? currentTrackSplits
              : [generateCreatorSplit(session, userId)]),
            generateArtistSplit(formArtist, isNewArtist, artist.email),
          ]);
        }
      }
    }

    // * Trigger validation if form has been submitted
    if (isSubmitted) {
      trigger("releaseArtists");
      for (const [index] of tracks.entries()) {
        trigger(`tracks.${index}.trackArtists`);
      }
    }
  };

  /**
   * Removes an artist from the release level and all tracks
   * @param artistId - The ID of the artist to remove
   */
  const removeReleaseArtist = (artistId: Address | UUID) => {
    const currentReleaseArtists = getValues("releaseArtists") || [];
    const currentReleaseSplits = getValues("releaseSplits") || [];

    // * Update release level
    const newReleaseArtists = currentReleaseArtists.filter(
      (artist) => artist.id !== artistId,
    );
    const newReleaseSplits = currentReleaseSplits.filter(
      (split) => split.id !== artistId,
    );

    // * Reset creator's percentage if it's the only one left
    if (newReleaseSplits.length === 1 && newReleaseSplits[0].id === userId) {
      newReleaseSplits[0].percentage = "";
    }

    setValue("releaseArtists", newReleaseArtists);
    setValue("releaseSplits", newReleaseSplits);
    // * Remove from all tracks
    if (!tracks) return;

    for (const [index] of tracks.entries()) {
      const currentTrackArtists =
        getValues(`tracks.${index}.trackArtists`) || [];
      const currentTrackSplits = getValues(`tracks.${index}.trackSplits`) || [];

      // * Update track level
      setValue(
        `tracks.${index}.trackArtists`,
        currentTrackArtists.filter((artist) => artist.id !== artistId),
      );
      setValue(
        `tracks.${index}.trackSplits`,
        currentTrackSplits.filter((split) => split.id !== artistId),
      );
    }

    // * Trigger validation if form has been submitted
    if (isSubmitted) {
      trigger("releaseArtists");
      for (const [index] of tracks.entries()) {
        trigger(`tracks.${index}.trackArtists`);
      }
    }
  };

  /**
   * Adds an artist to a specific track and creates their split
   * @param artist - The artist to add to the track
   * @param trackId - The UUID of the track to add the artist to
   */
  const addExistingTrackArtist = async (
    artist: ArtistSearchResult,
    trackId: UUID,
  ) => {
    // Get track index and current values
    const trackIndex = tracks?.findIndex((t) => t.uuid === trackId);
    if (trackIndex === undefined || trackIndex === -1) return;

    const currentTrackArtists =
      getValues(`tracks.${trackIndex}.trackArtists`) || [];
    const currentTrackSplits =
      getValues(`tracks.${trackIndex}.trackSplits`) || [];

    // Check for max artists and duplicates
    if (
      currentTrackArtists.length >= MAX_TRACK_ARTISTS ||
      currentTrackArtists.some((a) => a.id === artist.id)
    ) {
      return;
    }

    const formArtist = convertToFormArtist(artist);
    const isNewArtist = newArtists.some((temp) => temp.id === artist.id);

    // Update track artists and splits - ensure creator split exists
    setValue(`tracks.${trackIndex}.trackArtists`, [
      ...currentTrackArtists,
      formArtist,
    ]);

    const newTrackSplits = [
      ...(currentTrackSplits.length
        ? currentTrackSplits
        : [generateCreatorSplit(session, userId)]),
      ...(formArtist.id === userId
        ? []
        : [generateArtistSplit(formArtist, isNewArtist, artist.email)]),
    ];
    setValue(`tracks.${trackIndex}.trackSplits`, newTrackSplits);
  };

  /**
   * Removes an artist from a specific track
   * @param artistId - The ID of the artist to remove
   * @param trackId - The UUID of the track to remove the artist from
   */
  const removeTrackArtist = (artistId: Address | UUID, trackId: UUID) => {
    const trackIndex = tracks?.findIndex((t) => t.uuid === trackId);
    if (trackIndex === undefined || trackIndex === -1) return;

    const currentTrackArtists =
      getValues(`tracks.${trackIndex}.trackArtists`) || [];
    const currentTrackSplits =
      getValues(`tracks.${trackIndex}.trackSplits`) || [];

    const newTrackArtists = currentTrackArtists.filter(
      (artist) => artist.id !== artistId,
    );
    const newTrackSplits = currentTrackSplits
      .filter((split) => split.id !== artistId)
      .map((split) => ({ ...split }));

    if (
      newTrackSplits.length === 1 &&
      !newTrackSplits.some((x) => x.id === userId)
    ) {
      // we need to add a creator split
      newTrackSplits.push(generateCreatorSplit(session, userId));
    }

    setValue(`tracks.${trackIndex}.trackArtists`, newTrackArtists);
    setValue(`tracks.${trackIndex}.trackSplits`, newTrackSplits);
  };

  /**
   * Updates newArtists at either release or track level
   * @param artist - The artist to update
   * @param trackId - Optional track UUID. If provided, updates artist only to that track
   */
  const addNewArtist = (artist: ArtistSearchResult, trackId?: UUID) => {
    const artistWithId = artist;

    setNewArtists((prev) => [...prev, artistWithId]);

    const formArtist = convertToFormArtist(artistWithId);

    if (trackId) {
      // Track-level
      const trackIndex = tracks?.findIndex((t) => t.uuid === trackId);
      if (trackIndex === undefined || trackIndex === -1) return;

      const currentTrackArtists =
        getValues(`tracks.${trackIndex}.trackArtists`) || [];
      const currentTrackSplits =
        getValues(`tracks.${trackIndex}.trackSplits`) || [];

      // Check for max artists and duplicates
      if (
        currentTrackArtists.length >= MAX_TRACK_ARTISTS ||
        currentTrackArtists.some((a) => a.id === formArtist.id)
      ) {
        return;
      }

      // Update track level
      setValue(`tracks.${trackIndex}.trackArtists`, [
        ...currentTrackArtists,
        formArtist,
      ]);
      setValue(`tracks.${trackIndex}.trackSplits`, [
        ...currentTrackSplits,
        generateArtistSplit(formArtist, true, artistWithId.email),
      ]);
    } else {
      // Release-level
      const currentReleaseArtists = getValues("releaseArtists") || [];
      const currentReleaseSplits = getValues("releaseSplits") || [];

      // Check for duplicates
      if (currentReleaseArtists.some((a) => a.id === formArtist.id)) return;

      // Update release level
      setValue("releaseArtists", [...currentReleaseArtists, formArtist]);
      setValue("releaseSplits", [
        ...(currentReleaseSplits.length
          ? currentReleaseSplits
          : [generateCreatorSplit(session, userId)]),
        generateArtistSplit(formArtist, true, artistWithId.email),
      ]);

      // Sync to tracks if they have an available slot
      if (!tracks) return;

      for (const [index] of tracks.entries()) {
        const currentTrackArtists =
          getValues(`tracks.${index}.trackArtists`) || [];
        const currentTrackSplits =
          getValues(`tracks.${index}.trackSplits`) || [];

        if (currentTrackArtists.length < MAX_TRACK_ARTISTS) {
          setValue(`tracks.${index}.trackArtists`, [
            ...currentTrackArtists,
            formArtist,
          ]);
          setValue(`tracks.${index}.trackSplits`, [
            ...currentTrackSplits,
            generateArtistSplit(formArtist, true, artistWithId.email),
          ]);
        }
      }
    }
  };

  const generateNewArtistWithEmail = async (
    artist: ArtistSearchResult,
  ): Promise<ArtistSearchResult> => {
    // for new artists, replace their id: UUID w/ a deterministic userId if an email is provided
    let newArtistId = artist.id;

    if (artist.email && isEmail(artist.email)) {
      const res = await generateUserIdFromEmail(artist.email);
      if (!res.success) {
        throw new Error(res.error);
      }
      newArtistId = res.address;
    }

    const newAddedArtist: ArtistSearchResult = {
      id: newArtistId,
      name: artist.name,
      handle: artist.name,
      email: artist.email || "",
      picture_uri: "",
      isNewArtist: true,
    };
    return newAddedArtist;
  };

  /**
   * Handles artist changes for both release and track level
   * @param newArtists - The new array of artists
   * @param currentArtists - The current array of artists
   * @param searchResults - Current search results from the query
   * @param trackId - Optional track UUID. If provided, handles track level changes
   * @param skipRemoval - Optional. If provided, we skip automatic removal of artists
   */
  const handleArtistChanges = async ({
    newAddedArtists,
    currentArtists,
    searchResults,
    trackId,
    skipRemoval,
  }: HandleArtistChangeArgs): Promise<HandleArtistChangesResponse> => {
    // Skip if changes are from auto-update
    if (isAutoUpdating.current) return { success: true };

    if (!skipRemoval) {
      // Handle removals
      const removedArtists = currentArtists.filter(
        (currentArtist) =>
          !newAddedArtists.some((na) => na.id === currentArtist.id),
      );

      for (const artist of removedArtists) {
        if (trackId) {
          removeTrackArtist(artist.id, trackId);
        } else {
          removeReleaseArtist(artist.id);
        }
      }
    }

    // Handle additions
    const newlyAddedArtists = newAddedArtists.filter(
      (artist) =>
        !currentArtists.some((currentArtist) => currentArtist.id === artist.id),
    );

    // update track/release level artists/splits
    const processNewArtists = async () => {
      for (const artist of newlyAddedArtists) {
        const isNewAddedArtist =
          !searchResults?.some((result) => result.id === artist.id) &&
          !newArtists.some((na) => na.id === artist.id);

        if (isNewAddedArtist) {
          const generatedArtist = await generateNewArtistWithEmail(artist);
          addNewArtist(generatedArtist, trackId);
        } else {
          if (trackId) {
            await addExistingTrackArtist(artist, trackId);
          } else {
            await addExistingReleaseArtist(artist);
          }
        }
      }

      // only trigger validation if the form has been submitted
      if (isSubmitted) {
        if (trackId) {
          const trackIndex = tracks?.findIndex((t) => t.uuid === trackId);
          if (trackIndex === undefined || trackIndex === -1)
            return { success: true };
          trigger(`tracks.${trackIndex}.trackArtists`);
        } else {
          trigger("releaseArtists");
        }
      }
    };

    try {
      // execute the async function
      await processNewArtists();
      return { success: true };
    } catch (error) {
      // TODO - check if we need to remove any artists from the form, that may have errored
      setContext("handleArtistChanges()", {
        newlyAddedArtists,
        currentArtists,
        searchResults,
        trackId,
      });
      captureException(error);
      console.error("Error processing artist changes:", error);
      return {
        error: "There was a problem creating this account, please try again.",
        success: false,
      };
    }
  };

  /**
   * Updates the email for a new artist across all splits
   * @param artistId - The ID of the artist to update
   * @param email - The new email address
   */
  const updateArtistEmail = async (artistId: Address | UUID, email: string) => {
    // generate new userId from their email
    const res = await generateUserIdFromEmail(email);

    if (!res.success) {
      throw new Error(res.error);
    }

    const newArtistId = res.address;

    // Update in newArtists state
    setNewArtists((prev) =>
      prev.map((artist) =>
        artist.id === artistId ? { ...artist, id: newArtistId, email } : artist,
      ),
    );

    // Update in releaseArtists
    const releaseArtists = getValues("releaseArtists") || [];
    const updatedReleaseArtists = releaseArtists.map((artist) =>
      artist.id === artistId ? { ...artist, id: newArtistId, email } : artist,
    );
    setValue("releaseArtists", updatedReleaseArtists);

    // Update in release splits
    const releaseSplits = getValues("releaseSplits") || [];
    const updatedReleaseSplits = releaseSplits.map((split) =>
      split.id === artistId ? { ...split, id: newArtistId, email } : split,
    );
    setValue("releaseSplits", updatedReleaseSplits);

    // Update in all tracks artists/splits
    if (!tracks) return;

    for (const [index] of tracks.entries()) {
      // Update trackArtists
      const trackArtists = getValues(`tracks.${index}.trackArtists`) || [];
      const updatedTrackArtists = trackArtists.map((artist) =>
        artist.id === artistId ? { ...artist, id: newArtistId, email } : artist,
      );
      setValue(`tracks.${index}.trackArtists`, updatedTrackArtists);

      // Update trackSplits
      const trackSplits = getValues(`tracks.${index}.trackSplits`) || [];
      const updatedTrackSplits = trackSplits.map((split) =>
        split.id === artistId ? { ...split, id: newArtistId, email } : split,
      );
      setValue(`tracks.${index}.trackSplits`, updatedTrackSplits);
    }

    // if the form has been submitted, trigger revalidation
    if (isSubmitted) trigger();
  };

  /**
   * Adds a new collaborator split at either release or track level
   * @param trackId - Optional track UUID. If provided, adds split only to that track
   */
  const addCollaboratorSplit = (trackId?: UUID) => {
    if (trackId) {
      // Track-level split
      const trackIndex = tracks?.findIndex((t) => t.uuid === trackId);
      if (trackIndex === undefined || trackIndex === -1) return;

      const currentTrackSplits =
        getValues(`tracks.${trackIndex}.trackSplits`) || [];

      // Update track splits
      setValue(`tracks.${trackIndex}.trackSplits`, [
        ...(currentTrackSplits.length
          ? currentTrackSplits
          : [generateCreatorSplit(session, userId)]),
        { ...DEFAULT_SPLIT, uuid: generateUUID() },
      ]);
    } else {
      // Release-level split
      const currentReleaseSplits = getValues("releaseSplits") || [];

      // Update release splits
      setValue("releaseSplits", [
        ...(currentReleaseSplits.length
          ? currentReleaseSplits
          : [generateCreatorSplit(session, userId)]),
        { ...DEFAULT_SPLIT, uuid: generateUUID() },
      ]);
    }
  };

  // Function to add a pending avatar upload and track its completion
  const addPendingAvatarUpload = useCallback(
    async (jobId: string, artistId: Address | UUID) => {
      setPendingAvatarUploads((prev) => ({ ...prev, [jobId]: true }));

      // Start tracking the job progress
      streamJobProgress(jobId, "UploadProfilePicture")
        .onComplete(async (isCompleted) => {
          try {
            if (isCompleted) {
              // Mark the job as completed
              setPendingAvatarUploads((prev) => ({ ...prev, [jobId]: false }));

              const data = await fetchJobData<UploadProfilePictureJobData>(
                jobId,
                "UploadProfilePicture",
                jwt,
              );
              // Update the artist in newArtists with the profile picture
              if (data.pictureURI) {
                setNewArtists((prev) =>
                  prev.map((artist) =>
                    artist.id === artistId
                      ? { ...artist, picture_uri: data.pictureURI }
                      : artist,
                  ),
                );

                // Update artists in the form
                const releaseArtists = getValues("releaseArtists") || [];
                const updatedReleaseArtists = releaseArtists.map((artist) =>
                  artist.id === artistId
                    ? { ...artist, pictureUri: data.pictureURI }
                    : artist,
                );
                setValue("releaseArtists", updatedReleaseArtists);

                const releaseSplits = getValues("releaseSplits") || [];
                const updatedReleaseSplits = releaseSplits.map((artist) =>
                  artist.id === artistId
                    ? { ...artist, pictureUri: data.pictureURI }
                    : artist,
                );
                setValue("releaseSplits", updatedReleaseSplits);

                const tracks = getValues("tracks");

                // Update all tracks that have this artist
                if (tracks) {
                  for (const [index] of tracks.entries()) {
                    const trackArtists =
                      getValues(`tracks.${index}.trackArtists`) || [];
                    const updatedTrackArtists = trackArtists.map((artist) =>
                      artist.id === artistId
                        ? { ...artist, pictureUri: data.pictureURI }
                        : artist,
                    );
                    setValue(
                      `tracks.${index}.trackArtists`,
                      updatedTrackArtists,
                    );

                    const trackSplits =
                      getValues(`tracks.${index}.trackSplits`) || [];
                    const updatedTrackSplits = trackSplits.map((artist) =>
                      artist.id === artistId
                        ? { ...artist, pictureUri: data.pictureURI }
                        : artist,
                    );
                    setValue(`tracks.${index}.trackSplits`, updatedTrackSplits);
                  }
                }
              }
            }
          } catch (error) {
            console.error("Avatar upload error:", error);
            setPendingAvatarUploads((prev) => ({ ...prev, [jobId]: false }));
            toast.error("Failed to save profile picture");
            captureException(error);
            setContext("addPendingAvatarUpload()", {
              artistId,
            });
          }
        })
        .onError((error) => {
          console.error("Avatar upload error:", error);
          setPendingAvatarUploads((prev) => ({ ...prev, [jobId]: false }));
          toast.error("Failed to save profile picture");
          setContext("addPendingAvatarUpload()", {
            artistId,
          });
        })
        .start();
    },
    [jwt],
  );

  return (
    <ArtistsAndSplitsContext.Provider
      value={{
        newArtists,
        pendingAvatarUploads,
        handleArtistChanges,
        removeReleaseArtist,
        addNewArtist,
        generateNewArtistWithEmail,
        removeTrackArtist,
        updateArtistEmail,
        addCollaboratorSplit,
        addPendingAvatarUpload,
      }}
    >
      {children}
    </ArtistsAndSplitsContext.Provider>
  );
};

export const useArtistsAndSplits = () => {
  const context = useContext(ArtistsAndSplitsContext);
  if (!context) {
    throw new Error(
      "useArtistsAndSplits must be used within an ArtistsAndSplitsProvider",
    );
  }
  return context;
};
