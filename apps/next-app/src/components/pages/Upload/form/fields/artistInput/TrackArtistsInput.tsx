// Components
import {
  ArtistsMultiSelectCommand,
  ArtistsMultiSelectTrigger,
  ArtistsMultiSelectInput,
  ArtistsMultiSelectContent,
  ArtistsMultiSelectList,
  ArtistsMultiSelectItem,
} from "./ArtistsMultiSelectCommand";
import { ArtistResult } from "./ArtistResult";
import { AddArtist } from "./AddArtist";
import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";
import { AddArtistsCredenza } from "@/components/dialogs/Upload/AddArtistCredenza";

// Hooks
import { useState, useMemo } from "react";
import { useUser } from "@/store/UserContext";
import { useQuery } from "@tanstack/react-query";
import { useController, useFormContext, useWatch } from "react-hook-form";
import { useArtistsAndSplits } from "@/store/ArtistsAndSplitsContext";

// Utils
import { searchArtistsByNameFetcher } from "@/gql/queries/fetchers";
import { sortArtistsByName } from "@/utils/user";
import { isEmail } from "@/utils/strings";

// Constants
import {
  MAX_ARTISTS_PER_TRACK_FOR_LABEL,
  MAX_ARTISTS_PER_TRACK_FOR_ARTIST,
  MIN_ARTIST_NAME_LENGTH,
  MAX_ARTISTS_SEARCH_RESULTS,
} from "@/constants/forms/minMax";
import { TEST_ARTISTS_IDS } from "@/constants/users";
import { IS_PROD_ENV } from "@/constants/env";
import { RELEASE_TYPE } from "@/constants/release";

// Types
import type { ArtistSearchResult } from "@/types/users";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { UUID } from "@/types/misc";
import type { Address } from "viem";

type TrackArtistsInputProps = {
  isLabel: boolean;
  fieldName: `tracks.${number}.trackArtists`;
  disabled: boolean;
};

export const TrackArtistsInput = ({
  isLabel,
  fieldName,
  disabled,
}: TrackArtistsInputProps) => {
  const { newArtists, handleArtistChanges } = useArtistsAndSplits();
  const { control } = useFormContext<UploadFormValues>();

  const trackIndex = fieldName.split(".")[1];
  const tracks = useWatch({ control, name: "tracks" });
  const trackUuid = tracks[Number.parseInt(trackIndex)]?.uuid;

  const trackSplits = tracks[Number.parseInt(trackIndex)]?.trackSplits;
  const trackSplitsIds = trackSplits?.map((split) => split.id);

  const { field: trackArtistsField } = useController({
    name: fieldName,
    control,
  });

  const { userId } = useUser();
  const [searchInputValue, setSearchInputValue] = useState("");
  const releaseType = useWatch({ control, name: "releaseType" });

  // when set, we show a modal that initiates the "Add Artist" flow
  const [artistToCreate, setArtistToCreate] =
    useState<ArtistSearchResult | null>(null);

  const MAX_TRACK_ARTISTS = isLabel
    ? MAX_ARTISTS_PER_TRACK_FOR_LABEL
    : MAX_ARTISTS_PER_TRACK_FOR_ARTIST;

  const excludedUsers = useMemo(() => {
    const excluded = new Set<Address | UUID>();

    // exclude user's ID unless we are a compilation
    if (userId && releaseType !== RELEASE_TYPE.COMPILATION)
      excluded.add(userId.toLowerCase());

    // Exclude test artists IDs in production environment
    if (IS_PROD_ENV) {
      for (const id of TEST_ARTISTS_IDS) {
        excluded.add(id.toLowerCase());
      }
    }

    // Add track artists IDs
    for (const artist of trackArtistsField.value ?? []) {
      excluded.add(artist.id);
    }

    return Array.from(excluded);
  }, [userId, releaseType, trackArtistsField.value, trackSplitsIds]);

  const {
    data: searchResults,
    isLoading: loadingSearchResults,
    error: searchError,
  } = useQuery({
    queryKey: [
      "track-input-search-artists-by-name",
      { searchText: `${searchInputValue}%`, excludedUsers },
    ],
    queryFn: () =>
      searchArtistsByNameFetcher({
        searchText: `${searchInputValue}%`,
        excludedUsers,
      }),
    select: (res): ArtistSearchResult[] | undefined => res?.data?.catalog_users,
    enabled: !!searchInputValue && !!userId,
  });

  // Filter out artists that are already selected
  const filteredSearchResults = useMemo(() => {
    return (
      searchResults?.filter((r) => !excludedUsers.some((c) => c === r.id)) ?? []
    );
  }, [searchResults, excludedUsers]);

  // Combine and filter both database results and addedArtists
  const combinedSearchResults = useMemo(() => {
    // Filter newArtists based on search input and exclusions
    const matchingNewArtists = newArtists?.filter((artist) => {
      const isMatchingSearch = artist.name
        .toLowerCase()
        .includes(searchInputValue.toLowerCase());
      const isNotExcluded = !excludedUsers.some((id) => id === artist.id);
      const isNotInTrackArtists = !trackArtistsField.value?.some(
        (selected) => selected.id === artist.id,
      );
      const hasValidEmail = isEmail(artist?.email || "");

      return (
        isMatchingSearch &&
        isNotExcluded &&
        isNotInTrackArtists &&
        hasValidEmail
      );
    });

    return [...filteredSearchResults, ...(matchingNewArtists ?? [])];
  }, [
    filteredSearchResults,
    newArtists,
    searchInputValue,
    excludedUsers,
    trackArtistsField.value,
  ]);

  const sortedSearchResults = useMemo(() => {
    if (!combinedSearchResults.length) return [];
    return sortArtistsByName(
      combinedSearchResults,
      searchInputValue,
      MAX_ARTISTS_SEARCH_RESULTS,
    );
  }, [combinedSearchResults, searchInputValue]);

  const handleArtistsChange = (artists: ArtistSearchResult[]) => {
    if (artists.length > MAX_TRACK_ARTISTS) return;

    handleArtistChanges({
      newAddedArtists: artists,
      currentArtists: trackArtistsField.value || [],
      searchResults,
      trackId: trackUuid,
    });
  };

  const showAddArtist = useMemo(
    () =>
      searchInputValue.length >= MIN_ARTIST_NAME_LENGTH &&
      !loadingSearchResults &&
      !searchError &&
      !trackArtistsField.value?.some(
        (artist) =>
          artist.name.toLowerCase() === searchInputValue.toLowerCase(),
      ) &&
      !newArtists?.some(
        (artist) =>
          artist.name.toLowerCase() === searchInputValue.toLowerCase(),
      ),
    [
      searchInputValue,
      loadingSearchResults,
      searchError,
      trackArtistsField.value,
      newArtists,
    ],
  );

  const labelText = isLabel ? "Artist(s)" : "Additional artists";
  const placeholderText = isLabel ? "Artist name" : "Add up to 4 artists";

  return (
    <FormField
      key={fieldName}
      name={fieldName}
      control={control}
      render={({ field }) => (
        <FormItem>
          {artistToCreate && (
            <AddArtistsCredenza
              searchResults={searchResults}
              artist={artistToCreate}
              onOpenChange={() => setArtistToCreate(null)}
              fieldName={fieldName}
              trackUuid={trackUuid}
            />
          )}

          <FormLabel>{labelText}</FormLabel>
          <ArtistsMultiSelectCommand
            maxValues={MAX_TRACK_ARTISTS}
            values={field.value || []}
            inputValue={searchInputValue}
            setInputValue={setSearchInputValue}
            onValuesChange={handleArtistsChange}
            disableSearch={disabled}
          >
            <ArtistsMultiSelectTrigger>
              <ArtistsMultiSelectInput placeholder={placeholderText} />
            </ArtistsMultiSelectTrigger>
            <ArtistsMultiSelectContent>
              <ArtistsMultiSelectList
                loading={loadingSearchResults}
                searchError={searchError}
              >
                {sortedSearchResults?.map((artist) => (
                  <ArtistsMultiSelectItem key={artist.id} value={artist}>
                    <ArtistResult artist={artist} />
                  </ArtistsMultiSelectItem>
                ))}
                {showAddArtist && (
                  <AddArtist
                    inputValue={searchInputValue}
                    sortedResults={filteredSearchResults}
                    setArtistToCreate={setArtistToCreate}
                  />
                )}
              </ArtistsMultiSelectList>
            </ArtistsMultiSelectContent>
          </ArtistsMultiSelectCommand>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
