// Utils
import { isEmail } from "@/utils/strings";
import { getUserByEmailFetcher } from "@/utils/api/users";

// Hooks
import { useQuery } from "@tanstack/react-query";
import { useArtistsAndSplits } from "@/store/ArtistsAndSplitsContext";
import { useMemo } from "react";

// Types
import type { Address } from "viem";

type UseEmailAccountProps = {
  inputValue: string;
  userId: Address | null;
};

export const useEmailAccountInput = ({
  inputValue,
  userId,
}: UseEmailAccountProps) => {
  const { newArtists } = useArtistsAndSplits();
  const {
    data: emailUserResult,
    isLoading: loadingEmailResult,
    error: emailQueryError,
  } = useQuery({
    queryKey: ["get-user-by-email", inputValue.toLowerCase()],
    queryFn: () => getUserByEmailFetcher(inputValue.toLowerCase()),
    enabled: isEmail(inputValue),
  });

  // Check if the new artist has the same email as inputValue but is not the same artist
  const newArtistWithSameEmail = Boolean(
    newArtists.find(
      ({ id, email }) =>
        email?.toLowerCase() === inputValue.toLowerCase() && id !== userId,
    ),
  );

  const canSelect = useMemo(
    () =>
      !emailUserResult &&
      !loadingEmailResult &&
      !emailQueryError &&
      !newArtistWithSameEmail,
    [
      emailUserResult,
      loadingEmailResult,
      emailQueryError,
      newArtistWithSameEmail,
    ],
  );

  const isEmailTaken = useMemo(
    () => Boolean(emailUserResult || newArtistWithSameEmail),
    [emailUserResult, newArtistWithSameEmail],
  );

  return {
    loadingEmailResult,
    newArtistWithSameEmail,
    emailUserResult,
    canSelect,
    isEmailTaken,
    emailError: emailQueryError,
  };
};
