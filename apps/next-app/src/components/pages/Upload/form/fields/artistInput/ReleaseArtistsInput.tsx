// Components
import {
  ArtistsMultiSelectCommand,
  ArtistsMultiSelectTrigger,
  ArtistsMultiSelectInput,
  ArtistsMultiSelectContent,
  ArtistsMultiSelectList,
  ArtistsMultiSelectItem,
} from "./ArtistsMultiSelectCommand";
import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";
import { AddArtistsCredenza } from "@/components/dialogs/Upload/AddArtistCredenza";
import { ArtistResult } from "./ArtistResult";
import { AddArtist } from "./AddArtist";

// Hooks
import { useState, useMemo } from "react";
import { useUser } from "@/store/UserContext";
import { useQuery } from "@tanstack/react-query";
import { useController, useWatch } from "react-hook-form";
import { useArtistsAndSplits } from "@/store/ArtistsAndSplitsContext";

// Utils
import { searchArtistsByNameFetcher } from "@/gql/queries/fetchers";
import { sortArtistsByName } from "@/utils/user";
import { isEmail } from "@/utils/strings";
import { generateUUID } from "@/utils/id";

// Constants
import {
  MAX_ARTISTS_PER_RELEASE_FOR_ARTIST,
  MAX_ARTISTS_PER_RELEASE_FOR_LABEL,
  MAX_ARTISTS_SEARCH_RESULTS,
  MIN_ARTIST_NAME_LENGTH,
} from "@/constants/forms/minMax";
import { TEST_ARTISTS_IDS } from "@/constants/users";
import { IS_PROD_ENV } from "@/constants/env";
import { RELEASE_TYPE } from "@/constants/release";

// Types
import type { ArtistSearchResult } from "@/types/users";
import type { ReleaseCustomField } from "@/types/form";
import type { UUID } from "@/types/misc";
import type { Address } from "viem";

type ReleaseArtistsInputProps = ReleaseCustomField & { isLabel: boolean };

export const ReleaseArtistsInput = ({
  isLabel,
  control,
  disabled,
}: ReleaseArtistsInputProps) => {
  const { newArtists, handleArtistChanges } = useArtistsAndSplits();
  const { field: releaseArtistsField } = useController({
    name: "releaseArtists",
    control,
  });
  const { userId, session } = useUser();

  const [searchInputValue, setSearchInputValue] = useState("");

  // when set, we show a modal that initiates the "Add Artist" flow
  const [artistToCreate, setArtistToCreate] =
    useState<ArtistSearchResult | null>(null);

  const MAX_RELEASE_ARTISTS = isLabel
    ? MAX_ARTISTS_PER_RELEASE_FOR_LABEL
    : MAX_ARTISTS_PER_RELEASE_FOR_ARTIST;

  const releaseSplits = useWatch({ control, name: "releaseSplits" });
  const releaseType = useWatch({ control, name: "releaseType" });
  const releaseSplitsIds = releaseSplits?.map((split) => split.id);

  const excludedUsers = useMemo(() => {
    const excluded = new Set<Address | UUID>();

    // Add user's ID
    if (userId) excluded.add(userId.toLowerCase());

    // Exclude test artists IDs in production environment
    if (IS_PROD_ENV) {
      for (const id of TEST_ARTISTS_IDS) {
        excluded.add(id.toLowerCase());
      }
    }

    // Exclude collaborators from release splits
    if (releaseSplitsIds?.length) {
      // Filter out release artists from release splits to remove duplicates
      for (const splitId of releaseSplitsIds) {
        if (
          !releaseArtistsField.value?.some((artist) => artist.id === splitId)
        ) {
          excluded.add(splitId);
        }
      }
    }

    return Array.from(excluded);
  }, [userId, releaseArtistsField.value, releaseSplitsIds]);

  const {
    data: searchResults,
    isLoading: loadingSearchResults,
    error: searchError,
  } = useQuery({
    queryKey: [
      "release-input-search-artists-by-name",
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
  const filteredSearchResults = useMemo(
    () =>
      searchResults?.filter(
        (artist) =>
          !releaseArtistsField.value?.some(
            (selected) => selected.id === artist.id,
          ),
      ) ?? [],
    [releaseArtistsField, searchResults],
  );

  // Combine and filter both database results and addedArtists
  const combinedSearchResults = useMemo(() => {
    // Filter newArtists based on search input and exclusions
    const matchingNewArtists = newArtists?.filter((artist) => {
      const isMatchingSearch = artist.name
        .toLowerCase()
        .includes(searchInputValue.toLowerCase());
      const isNotInReleaseArtists = !releaseArtistsField.value?.some(
        (selected) => selected.id === artist.id,
      );
      const hasValidEmail = isEmail(artist?.email || "");

      return isMatchingSearch && isNotInReleaseArtists && hasValidEmail;
    });

    return [...filteredSearchResults, ...(matchingNewArtists ?? [])];
  }, [
    filteredSearchResults,
    searchInputValue,
    releaseArtistsField.value,
    newArtists,
  ]);

  const handleArtistsChange = (artists: ArtistSearchResult[]) => {
    if (artists.length > MAX_RELEASE_ARTISTS) return;

    handleArtistChanges({
      newAddedArtists: artists,
      currentArtists: releaseArtistsField.value || [],
      searchResults,
    });
  };

  const isCompilation = releaseType === RELEASE_TYPE.COMPILATION;
  const showAddArtist = useMemo(
    () =>
      !isCompilation &&
      searchInputValue.length >= MIN_ARTIST_NAME_LENGTH &&
      !loadingSearchResults &&
      !searchError &&
      !releaseArtistsField.value?.some(
        (artist) =>
          artist.name.toLowerCase() === searchInputValue.toLowerCase(),
      ) &&
      !newArtists?.some(
        (artist) =>
          artist.name.toLowerCase() === searchInputValue.toLowerCase(),
      ),
    [
      isCompilation,
      searchInputValue,
      loadingSearchResults,
      searchError,
      releaseArtistsField.value,
      newArtists,
    ],
  );

  const sortedSearchResults = useMemo(() => {
    if (!combinedSearchResults.length) return [];
    return sortArtistsByName(
      combinedSearchResults,
      searchInputValue,
      MAX_ARTISTS_SEARCH_RESULTS,
    );
  }, [combinedSearchResults, searchInputValue]);

  const labelText = isCompilation
    ? "Artist"
    : isLabel
      ? "Artist(s)"
      : "Additional artists";
  const placeholderText = isLabel ? "Artist name" : "Add up to 4 artists";

  // biome-ignore lint/correctness/useExhaustiveDependencies: make the label the creator for compilations
  const creator = useMemo(
    () => ({
      uuid: generateUUID(),
      id: userId as Address,
      name: session?.name as string,
      handle: session?.handle as string,
    }),
    [isCompilation, session?.name, session?.handle, userId],
  );

  return (
    <FormField
      control={control}
      name="releaseArtists"
      render={({ field }) => (
        <FormItem>
          {artistToCreate && (
            <AddArtistsCredenza
              fieldName="releaseArtists"
              searchResults={searchResults}
              artist={artistToCreate}
              onOpenChange={() => setArtistToCreate(null)}
            />
          )}
          <FormLabel>{labelText}</FormLabel>
          <ArtistsMultiSelectCommand
            maxValues={MAX_RELEASE_ARTISTS}
            values={isCompilation ? [creator] : field.value || []}
            inputValue={searchInputValue}
            setInputValue={setSearchInputValue}
            onValuesChange={handleArtistsChange}
            disableSearch={disabled || isCompilation}
          >
            <ArtistsMultiSelectTrigger disabled={isCompilation}>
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
