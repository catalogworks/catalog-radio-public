// Components
import {
  SingleSelector,
  SingleSelectorContent,
  SingleSelectorInput,
  SingleSelectorItem,
  SingleSelectorList,
  SingleSelectorTrigger,
} from "./SingleSelectorInput";
import { FormField, FormItem } from "@/components/ui/Form";
import { UserResult } from "./UserResult";

// Utils
import {
  getUserByIdFetcher,
  searchUsersByHandleAndNameFetcher,
} from "@/gql/queries/fetchers";
import { getUserIdByEmbeddedWalletEmail } from "@/utils/api/users";
import { type Address, isAddress } from "viem";
import { isEmail } from "@/utils/strings";

// Hooks
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { useArtistsAndSplits } from "@/store/ArtistsAndSplitsContext";
import { useUser } from "@/store/UserContext";

// Types
import {
  Collaborator_Types_Enum,
  type Users,
} from "@/gql/types/__generated__/hasura/graphql";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { RootArtistsFieldName, RootSplitFieldName } from "@/types/form";
import type { UserSearchResult } from "@/types/users";
import type { Split, Splits } from "@/constants/forms/upload/splits";
import type { UUID } from "@/types/misc";

type CollaboratorInputProps = {
  fieldName: RootSplitFieldName;
  rootArtistsFieldName: RootArtistsFieldName;
  disabled: boolean;
  splits: Splits;
  trackUuid?: UUID;
};

/**
   UI element for Secondary Collaborator input, which allows selecting
   either an existing user or providing an email
*/
export const CollaboratorInput = ({
  fieldName,
  rootArtistsFieldName,
  disabled,
  splits,
  trackUuid,
}: CollaboratorInputProps) => {
  const [inputValue, setInputValue] = useState("");
  const [selectedUser, setSelectedUser] = useState<Partial<Users> | null>(null);
  const [userIdForEmail, setUserIdForEmail] = useState("");
  const [determiningUserForEmail, setDeterminingUserForEmail] = useState(false);
  const [determineUserIdError, setDetermineUserIdError] =
    useState<Error | null>(null);
  const { userId: loggedInUserId } = useUser();

  const userId = loggedInUserId ? [loggedInUserId] : [];

  const { setValue, getValues } = useFormContext<UploadFormValues>();

  const { newArtists } = useArtistsAndSplits();

  const currentArtists = getValues(rootArtistsFieldName);
  const releaseArtistsIds = getValues("releaseSplits")?.map((x) => x.id) ?? [];
  const tracks = getValues("tracks");
  const currentTrack = tracks?.find((track) => track.uuid === trackUuid);
  const currentTrackArtistsIds =
    currentTrack?.trackSplits?.map((x) => x.id) ?? [];

  const artistsMissingFromSplits = currentArtists?.filter((x) =>
    trackUuid
      ? !currentTrackArtistsIds.includes(x.id as Address)
      : !releaseArtistsIds.includes(x.id as Address),
  );

  // Exclude track or release artists from collaborator input
  const excludedUsers = useMemo(() => {
    // Include the user's own ID
    const excluded = userId;

    // If trackUuid exists, exclude track artists, otherwise exclude release artists
    const artistsToExclude = trackUuid
      ? currentTrackArtistsIds
      : releaseArtistsIds;

    // Add the artists IDs if they exist
    if (artistsToExclude?.length) {
      excluded.push(...artistsToExclude);
    }

    return excluded;
  }, [userId, trackUuid, currentTrackArtistsIds, releaseArtistsIds]);

  // search for users by handle & name based on input value
  const {
    data: searchResults,
    isLoading: loadingSearchResults,
    error: searchError,
  } = useQuery({
    queryKey: [
      "release-input-search-users-by-handle-name",
      { searchText: `%${inputValue}%`, excludedUsers },
    ],
    queryFn: () =>
      searchUsersByHandleAndNameFetcher({
        searchText: `%${inputValue}%`,
        excludedUsers,
      }),
    select: (res): UserSearchResult[] | undefined => res?.data?.catalog_users,
    enabled: !!inputValue && !!loggedInUserId,
  });

  // fetch user associated with embedded wallet
  const {
    data: emailUserResult,
    isLoading: loadingEmailResult,
    error: emailQueryError,
  } = useQuery({
    queryKey: ["release-input-get-user-by-id", { id: userIdForEmail }],
    queryFn: () => getUserByIdFetcher({ id: userIdForEmail }),
    select: (res): UserSearchResult | undefined | null =>
      res?.data?.users_by_pk,
    enabled: !!userIdForEmail,
  });

  // Filter users who have a wallet address for their name/handle
  const filteredSearchResults = useMemo(
    () =>
      searchResults?.filter(
        (r) => !isAddress(r.name) && !isAddress(r.handle),
      ) ?? [],
    [searchResults],
  );

  const getCollaboratorSearchError = (): Error | null => {
    if (searchError) {
      return new Error("Error fetching users");
    }
    if (inputIsEmail) {
      if (emailQueryError) {
        return new Error("Error fetching user by email");
      }
      if (determineUserIdError) {
        return new Error("Error determining user ID by email");
      }
    }
    return null;
  };

  const inputIsAddress = isAddress(inputValue);
  const inputIsEmail = useMemo(() => isEmail(inputValue), [inputValue]);

  const newArtistsEmails = newArtists?.map((artist) => artist.email);

  const isEmailTaken = useMemo(
    () =>
      inputIsEmail &&
      newArtistsEmails?.includes(inputValue) &&
      inputValue !== emailUserResult?.email,
    [inputIsEmail, newArtistsEmails, inputValue, emailUserResult?.email],
  );

  const getResults = useCallback(() => {
    let results = [];
    if (inputIsEmail) {
      results = emailUserResult
        ? [emailUserResult] // catalog user with derived emedded wallet address
        : [{ id: userIdForEmail, email: inputValue } as UserSearchResult]; // non-catalog user derived from email
    } else if (inputIsAddress) {
      if (searchResults?.some(({ id }) => id === inputValue.toLowerCase())) {
        results = searchResults; // return unfiltered results if they contain the wallet address in the input
      } else {
        results = [{ id: inputValue.toLowerCase() } as UserSearchResult]; // exact match for wallet address w/o profile
      }
    } else {
      results = filteredSearchResults; // results w/o wallet addresses in name/handle
    }
    if (artistsMissingFromSplits) {
      results = [
        ...artistsMissingFromSplits.filter(
          (x) =>
            x.email?.toLowerCase().includes(inputValue?.toLowerCase()) ||
            x.name.toLowerCase().includes(inputValue?.toLowerCase()),
        ),
        ...results,
      ];
    }
    // filter out splits that have already been selected and the user themselves
    return results.filter(
      (r) => !splits?.some((s) => s.id === r.id) && r.id !== loggedInUserId,
    );
  }, [
    splits,
    emailUserResult,
    filteredSearchResults,
    inputValue,
    inputIsAddress,
    inputIsEmail,
    searchResults,
    userIdForEmail,
    loggedInUserId,
    artistsMissingFromSplits,
  ]);

  const getLoading = () =>
    inputIsEmail
      ? determiningUserForEmail || loadingEmailResult
      : loadingSearchResults;

  const results = getResults();
  const loading = getLoading();
  const error = getCollaboratorSearchError();

  // used to prevent loading state flickering when inputValue changes
  const latestCallId = useRef(0);

  // handle email input changes
  useEffect(() => {
    if (inputIsEmail) {
      const currentCallId = ++latestCallId.current;
      setDeterminingUserForEmail(true);

      getUserIdByEmbeddedWalletEmail(inputValue)
        .then((address) => {
          if (currentCallId === latestCallId.current) {
            setUserIdForEmail(address.toLowerCase());
            setDetermineUserIdError(null);
            setDeterminingUserForEmail(false);
          }
        })
        .catch((error) => {
          if (currentCallId === latestCallId.current) {
            setDetermineUserIdError(error);
            setDeterminingUserForEmail(false);
          }
        });
    } else {
      setUserIdForEmail("");
      setDeterminingUserForEmail(false); // reset loading state if email input is cleared
    }
  }, [inputIsEmail, inputValue]);

  // Update the form value when a user is selected
  const updateFormValue = (user: UserSearchResult) => {
    if (isEmailTaken) return;
    // Get the existing split to preserve its percentage
    const existingSplit = getValues(fieldName);
    const updatedSplit: Split = {
      ...existingSplit, // Preserve existing values including percentage
      uuid: existingSplit?.uuid as UUID,
      percentage: existingSplit?.percentage || "",
      id: user.id as Address,
      name: user.name || user.handle || user.id.slice(0, 6),
      handle: user.handle || user.id.slice(0, 6),
      pictureUri: user.picture_uri || "",
      email: user.email || "",
      type: Collaborator_Types_Enum.Other,
    };

    // check if the user is w/in the releaseArtists/trackArtists already
    const existingArtist = getValues(rootArtistsFieldName)?.find(
      (x) => x.id === user.id,
    );
    if (existingArtist) {
      // if so, ensure they are of type Artist in the splits
      updatedSplit.type = Collaborator_Types_Enum.Artist;
    }
    setValue(fieldName, updatedSplit);
  };

  return (
    <FormField
      name={fieldName}
      render={({ field }) => (
        <FormItem aria-required className="w-full">
          <SingleSelector
            value={field.value || ""}
            inputValue={inputValue}
            selectedUser={selectedUser}
            setSelectedUser={setSelectedUser}
            setInputValue={setInputValue}
            onValueChange={(val: string) => {
              const user = results.find((u) => u.id === val);
              if (user) {
                if (inputIsEmail && user.id.startsWith(user.name)) {
                  user.email = inputValue;
                }
                updateFormValue(user);
              }
            }}
            isEmailTaken={isEmailTaken}
            className="w-full"
          >
            <SingleSelectorTrigger className="!border-0 bg-transparent !px-0 !ring-0 hover:!border-0 focus:!border-0 focus-visible:!ring-0">
              <SingleSelectorInput
                placeholder="Artist name, email, or username"
                disabled={disabled}
              />
            </SingleSelectorTrigger>
            <SingleSelectorContent>
              <SingleSelectorList loading={loading} error={error}>
                {results?.map((user) => (
                  <SingleSelectorItem
                    key={user.id}
                    value={user.id.toString()}
                    user={user}
                    disabled={isEmailTaken}
                  >
                    <UserResult
                      inputIsEmail={inputIsEmail}
                      inputValue={inputValue}
                      user={user}
                    />
                  </SingleSelectorItem>
                ))}
              </SingleSelectorList>
            </SingleSelectorContent>
          </SingleSelector>
        </FormItem>
      )}
    />
  );
};
