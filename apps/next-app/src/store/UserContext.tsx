"use client";

// Hooks
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { useRecentPurchaseStorage } from "@/hooks/useRecentPurchaseStorage";
import { usePrivyLogin } from "@/hooks/usePrivyLogin";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useHasNewFeedActivity } from "@/hooks/useHasNewFeedActivity";

// Utils
import { clearJwt, updateSessionAfterAuthentication } from "@/utils/session";
import { setContext, captureException } from "@sentry/nextjs";
import { getOptimizedImageUrl } from "@/utils/images";
import { redirectToSignupFlow } from "@/utils/signup";
import { truncateAddress } from "@/utils/strings";
import { getEnsName } from "@/utils/ens";
import { toast } from "sonner";
import { getUserDataQueryOptions } from "@/utils/queries/users";
import { type Address, isAddress } from "viem";
import { getQueryClient } from "@/utils/queryClient";
import {
  saveCollectionsToLocalStorage,
  loadCollectionsFromLocalStorage,
  clearCollectionsFromLocalStorage,
} from "@/utils/localPurchases";

// Types
import type { AuthenticatedUser } from "@/types/selectors";
import type { ISession } from "@/utils/api/session";
import type { UUID } from "@/types/misc";

type UserContextType = {
  session: ISession | null;
  jwt: string;
  user?: AuthenticatedUser | null;
  userId: Address | null;
  displayName: string | null;
  avatarSrc: string | null;
  trackCollection: Set<UUID>;
  releaseCollection: Set<UUID>;
  isEmbeddedWallet: boolean;
  userIsLoading: boolean;
  userContextIsLoading: boolean;
  userError: string | null;
  setUserIsLoading: (isLoading: boolean) => void;
  refreshUser: (updateSession?: boolean) => Promise<void>;
  resetUserContext: () => void;
  storePurchasedReleaseInRedis: (releaseId: UUID) => void;
  storePurchasedTrackInRedis: (trackId: UUID) => void;
  setSession: (session: ISession | null) => void;
  hasNewFeedActivity: boolean | null;
  setHasNewFeedActivity: React.Dispatch<React.SetStateAction<boolean | null>>;
};

export const UserContext = createContext<UserContextType | undefined>(
  undefined,
);

export const UserProvider: React.FC<{
  session?: ISession | null;
  children: React.ReactNode;
}> = ({ session: cookieSession, children }) => {
  // note: cookieSession sometimes is an empty object, which we should treat as null
  const [session, setSession] = useState<ISession | null>(
    cookieSession?.address ? cookieSession : null,
  );
  const [jwt, setJwt] = useState<string>(session?.jwt || "");
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [trackCollection, setTrackCollection] = useState<Set<UUID>>(new Set());
  const [releaseCollection, setReleaseCollection] = useState<Set<UUID>>(
    new Set(),
  );
  const [userIsLoading, setUserIsLoading] = useState(false);
  const [userErrorMessage, setUserErrorMessage] = useState<string | null>(null);

  const {
    ready,
    authenticated,
    isEmbeddedWallet,
    privyUser,
    logout,
    getAccessToken,
  } = usePrivyLogin(setUserIsLoading);

  const router = useRouter();
  const queryClient = getQueryClient();

  // Computed values
  const userId = useMemo(
    () =>
      (privyUser?.wallet?.address?.toLowerCase() as Address) ||
      session?.address?.toLowerCase(),
    [privyUser, session],
  );

  const {
    hasNewActivity: hasNewFeedActivity,
    setHasNewActivity: setHasNewFeedActivity,
  } = useHasNewFeedActivity(userId);

  const {
    data: user,
    isLoading: userContextIsLoading,
    error: queryError,
    refetch: refetchUserQuery,
  } = useQuery(getUserDataQueryOptions(userId, jwt));

  const {
    locallyPurchasedCRReleases,
    locallyPurchasedCRTracks,
    storePurchasedReleaseInRedis,
    storePurchasedTrackInRedis,
  } = useRecentPurchaseStorage(user?.id as Address | undefined);

  const avatarSrc = useMemo(() => {
    const picture_uri = user?.picture_uri || session?.avatarSrc || null;
    if (picture_uri) {
      return getOptimizedImageUrl({
        imageUri: picture_uri,
        isAvatar: true,
        options: { imageFit: "cover" },
      });
    }
    return null;
  }, [user, session]);

  // Load collections from localStorage on mount
  useEffect(() => {
    const { trackCollection, releaseCollection } =
      loadCollectionsFromLocalStorage();
    setTrackCollection(trackCollection);
    setReleaseCollection(releaseCollection);
  }, []);

  useEffect(() => {
    if (user) {
      // Clear any previous error
      setUserErrorMessage(null);

      // Parse collections from user data
      const {
        owned_cr_tokens,
        owned_cr_albums,
        owned_tokens,
        owned_cosign_tokens,
      } = user;
      const tracks =
        owned_cr_tokens
          ?.map(({ cr_token }) => cr_token?.track?.id)
          .filter((id) => !!id) ?? [];
      const releases =
        owned_cr_albums
          ?.map(({ cr_album }) => cr_album?.releases?.release?.id)
          .filter((id) => !!id) ?? [];
      const cosigns =
        owned_cosign_tokens
          ?.map(({ cosign_token }) => cosign_token.track?.id)
          .filter((id) => !!id) ?? [];
      const legacyTracks =
        owned_tokens?.map(({ track }) => track?.id).filter((id) => !!id) ?? [];

      // Combine fetched collections with locally stored ones
      const newTrackCollection = new Set(
        [
          ...tracks,
          ...legacyTracks,
          ...cosigns,
          ...locallyPurchasedCRTracks,
        ].filter(Boolean),
      );
      const newReleaseCollection = new Set([
        ...releases,
        ...locallyPurchasedCRReleases,
      ]);

      setTrackCollection(newTrackCollection);
      setReleaseCollection(newReleaseCollection);

      // Save to localStorage
      saveCollectionsToLocalStorage(newTrackCollection, newReleaseCollection);

      // Check onboarding status
      if (!user.is_onboarded) {
        redirectToSignupFlow(router);
      }
    } else if (!userContextIsLoading && !queryError) {
      // Handle case where query finished loading but user is null (e.g., logged out)
      const newTrackCollection = new Set(locallyPurchasedCRTracks);
      const newReleaseCollection = new Set(locallyPurchasedCRReleases);

      setTrackCollection(newTrackCollection);
      setReleaseCollection(newReleaseCollection);

      // Save to localStorage
      saveCollectionsToLocalStorage(newTrackCollection, newReleaseCollection);
    }
  }, [
    user,
    userContextIsLoading,
    queryError,
    router,
    locallyPurchasedCRTracks,
    locallyPurchasedCRReleases,
  ]);

  useEffect(() => {
    if (queryError) {
      setContext("userId", { userId });
      captureException(queryError);
      setUserErrorMessage(queryError.message); // Set user-facing error message
      logout(); // Call Privy logout
      toast.error("We had trouble loading your profile, please try again");
    }
  }, [queryError, userId, logout]);

  const refreshUser = useCallback(
    async (updateSession?: boolean) => {
      // Handle session update logic *before* refetching if needed
      if (updateSession && privyUser) {
        try {
          const newSession = await updateSessionAfterAuthentication(privyUser);
          setSession(newSession); // Update session state
          if (newSession?.jwt && newSession.jwt !== jwt) {
            setJwt(newSession.jwt); // Update JWT state if changed
            // Query will refetch automatically due to jwt change in queryOptions dependency
          }
        } catch (error) {
          console.error("Failed to update session during refresh:", error);
        }
      }

      // Trigger the query refetch
      try {
        await refetchUserQuery();
      } catch (error) {
        console.error("Error occurred during explicit user refetch:", error);
      }
    },
    [privyUser, refetchUserQuery, jwt],
  );

  const resetUserContext = useCallback(async () => {
    if (ready && !authenticated) {
      clearJwt(); // Clear local storage JWT
      try {
        // Clear session cookie via API
        await fetch("/api/session", { method: "DELETE" });
      } catch (error) {
        console.error("Error clearing session cookie:", error);
      }
    }
    // Reset local state
    setSession(null);
    setJwt("");
    setDisplayName(null);
    setTrackCollection(new Set());
    setReleaseCollection(new Set());
    setUserErrorMessage(null);

    // Clear localStorage
    clearCollectionsFromLocalStorage();

    // Reset the React Query cache for the user
    queryClient.invalidateQueries({ queryKey: ["userContext", userId, jwt] });
    // Explicitly set data to null in the cache for immediate UI update
    queryClient.setQueryData(
      getUserDataQueryOptions(userId, undefined).queryKey,
      null,
    );
  }, [ready, authenticated, queryClient, userId, jwt]);

  useEffect(() => {
    const _jwt = localStorage.getItem("hasuraJwt");
    if (!ready) return; // Wait for privy

    if (!authenticated && _jwt && session?.jwt) {
      // Get new token from privy
      getAccessToken();
    }
    // Should be no need to call refreshUser here. useQuery handles fetching when enabled (userId & jwt exist).
    else if (!authenticated && (!_jwt || !session?.jwt)) {
      // If not authenticated and no tokens exist, potentially reset context
    }
  }, [ready, authenticated, session, getAccessToken]);

  useEffect(() => {
    const handleJwtUpdated = (event: CustomEvent) => {
      const { jwt: newJwt } = event.detail;
      if (newJwt && newJwt !== "undefined") {
        setJwt(newJwt); // Update state, query will refetch if enabled
      } else if (jwt) {
        // Only clear if it was previously set
        setJwt(""); // Clear JWT, query will become disabled/refetch
      }
    };
    window.addEventListener("jwtUpdated", handleJwtUpdated as EventListener);
    return () => {
      window.removeEventListener(
        "jwtUpdated",
        handleJwtUpdated as EventListener,
      );
    };
  }, [jwt]);

  useEffect(() => {
    const computeDisplayName = async () => {
      const name = user?.name ?? session?.name;
      if (name) {
        if (!isAddress(name)) {
          setDisplayName(name);
        } else if (userId && userId.toLowerCase() === name.toLowerCase()) {
          // If name is the user's address, try ENS
          try {
            const ens = await getEnsName(userId);
            setDisplayName(ens ?? truncateAddress(userId));
          } catch (_ensError) {
            setDisplayName(truncateAddress(userId));
          }
        }
      }
    };
    computeDisplayName();
  }, [userId, session?.name, user?.name]);

  return (
    <UserContext.Provider
      value={{
        session,
        jwt,
        user,
        userId, // prevents `0x${string}` typecasting
        displayName,
        avatarSrc,
        trackCollection,
        releaseCollection,
        isEmbeddedWallet,
        userError: userErrorMessage,
        userIsLoading,
        userContextIsLoading,
        setSession,
        setUserIsLoading,
        refreshUser,
        resetUserContext,
        storePurchasedReleaseInRedis,
        storePurchasedTrackInRedis,
        hasNewFeedActivity,
        setHasNewFeedActivity,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser() must be used within <UserProvider>");
  return context;
};
