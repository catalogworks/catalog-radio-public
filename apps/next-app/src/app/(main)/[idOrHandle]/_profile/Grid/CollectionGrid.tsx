"use client";
// Components
import { GridSkeleton } from "@/components/Grid/GridSkeleton";
import { GridContainer } from "./GridContainer";
import { EmptyGrid } from "./EmptyGrid";

// Utils
import { processGridItems } from "@/components/Grid/GridItem";
import { getProfileCollection } from "@/utils/api/profiles";
import { createQueue } from "@/utils/musicPlayer";
import { toast } from "sonner";
import {
  combineCollection,
  sortCrCollectionByDatePurchased,
  sortLegacyTracksByDateCollected,
} from "@/utils/profile";

// Hooks
import { useCallback, useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";

// Constants
const { COLLECTION } = ProfileNavigationTabs;

// Types
import type {
  CollectedLegacyTrack,
  CollectedRelease,
  CollectedCrTrack,
  CollectionItem,
  UserCollection,
  UserProfile,
  LocalUserReleasesCollection,
  LocalUserTrackCollection,
} from "@/types/selectors";
import { ProfileNavigationTabs } from "@/types/profile";

type CollectionGridProps = {
  isOwner: boolean;
  collection: UserCollection;
  localReleases: LocalUserReleasesCollection;
  localTracks: LocalUserTrackCollection;
  user: UserProfile;
};

const getInitialCollection = (
  collection: UserCollection,
  user: UserProfile,
) => {
  if (!collection) return [];
  const {
    owned_cr_albums,
    owned_cr_tokens,
    owned_tokens,
    owned_cosign_tokens,
  } = collection;

  const sortedCrCollection = sortCrCollectionByDatePurchased({
    owned_cr_albums,
    owned_cr_tokens,
  });
  const sortedLegacyTracks = sortLegacyTracksByDateCollected(
    owned_tokens
      .map(({ track }) => track)
      .filter((track): track is CollectedLegacyTrack => !!track),
    user.id,
  );

  const sortedCosignTracks = sortLegacyTracksByDateCollected(
    owned_cosign_tokens
      .map(({ cosign_token }) => cosign_token.track)
      .filter((track): track is CollectedLegacyTrack => !!track),
    user.id,
  );

  const combinedCollection = combineCollection(
    sortedCrCollection,
    sortedLegacyTracks,
    sortedCosignTracks,
  );

  return combinedCollection;
};

export const CollectionGrid = ({
  isOwner,
  user,
  collection,
  localReleases,
  localTracks,
}: CollectionGridProps) => {
  // * Collection
  // fetchedCollection is the combined collection of cr_albums, cr_tokens & legacy tracks
  const [fetchedAllCollection, setFetchedAllCollection] = useState(false);
  const [fetchedCollection, setFetchedCollection] = useState<CollectionItem[]>(
    getInitialCollection(collection, user),
  );

  const [crAlbumsOffset, setCrAlbumsOffset] = useState(
    collection?.owned_cr_albums.length ?? 0,
  );

  const [crTokensOffset, setCrTokensOffset] = useState(
    collection?.owned_cr_tokens.length ?? 0,
  );

  const [fetchedCrAlbums, setFetchedCrAlbums] = useState<CollectedRelease[]>(
    collection?.owned_cr_albums
      .map(({ cr_album }) => cr_album?.releases?.release)
      .filter((release) => !!release) ?? [],
  );
  const [fetchedCrTokens, setFetchedCrTokens] = useState<CollectedCrTrack[]>(
    collection?.owned_cr_tokens
      .map(({ cr_token }) => cr_token?.track)
      .filter((track) => !!track) ?? [],
  );
  const [fetchedOwnedLegacyTracks, setFetchedOwnedLegacyTracks] = useState<
    CollectedLegacyTrack[]
  >([
    ...(collection?.owned_tokens
      .map(({ track }) => track)
      .filter((track): track is CollectedLegacyTrack => !!track) ?? []),
    ...(collection?.owned_cosign_tokens
      .map(({ cosign_token }) => cosign_token.track)
      .filter((track): track is CollectedLegacyTrack => !!track) ?? []),
  ]);

  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const { ref, inView } = useInView();

  const uniqueLocalTracks = localTracks.filter(
    (track) => !fetchedCollection.some(({ id }) => id === track.id),
  );
  const uniqueLocalReleases = localReleases.filter(
    (release) => !fetchedCollection.some(({ id }) => id === release.id),
  );

  // Temp removing nulls from collection - this shouldn't be necessary in production
  const collectionWithoutNulls = [
    ...uniqueLocalTracks,
    ...uniqueLocalReleases,
    ...fetchedCollection.filter((item) => item !== null),
  ];

  const queue = createQueue(collectionWithoutNulls, user.referral_code);

  const gridContent = processGridItems({
    referrer: user,
    records: collectionWithoutNulls,
    queue,
    canDownload: isOwner,
    isOwner,
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: watch for fetchCrAlbums or fetchCrTokens changes
  const loadMoreCollection = useCallback(async () => {
    if (fetchedAllCollection) return;
    try {
      setIsLoadingItems(true);
      const res = await getProfileCollection({
        userId: user.id,
        offsetCrTokens: crTokensOffset,
        offsetCrAlbums: crAlbumsOffset,
        offsetTokens: fetchedOwnedLegacyTracks.length,
        offsetCosignTokens: fetchedOwnedLegacyTracks.length,
      });

      if (!res?.collection) return;

      const {
        owned_cr_albums,
        owned_cr_tokens,
        owned_tokens,
        owned_cosign_tokens,
      } = res.collection;

      const newCombinedCollection = combineCollection(
        [...owned_cr_albums, ...owned_cr_tokens],
        owned_tokens
          .filter((t): t is { track: CollectedLegacyTrack } => !!t.track)
          .map(({ track }) => track),
        owned_cosign_tokens
          .filter(
            (t): t is { cosign_token: { track: CollectedLegacyTrack } } =>
              !!t.cosign_token?.track,
          )
          .map(({ cosign_token }) => cosign_token.track),
      );

      const noMoreResults = !newCombinedCollection?.length;
      if (noMoreResults) {
        setFetchedAllCollection(true);
      } else {
        setFetchedCollection((prevCollection) => [
          ...prevCollection,
          ...newCombinedCollection,
        ]);
        setFetchedCrAlbums((prevCrAlbums) => [
          ...prevCrAlbums,
          ...owned_cr_albums
            .map(({ cr_album }) => cr_album?.releases?.release)
            .filter((release) => release != null),
        ]);
        setFetchedCrTokens((prevCrTokens) => [
          ...prevCrTokens,
          ...owned_cr_tokens
            .map(({ cr_token }) => cr_token?.track)
            .filter((track) => !!track),
        ]);
        setFetchedOwnedLegacyTracks((prevTokens) => [
          ...prevTokens,
          ...owned_tokens
            .filter((t): t is { track: CollectedLegacyTrack } => !!t.track)
            .map(({ track }) => track),
          ...owned_cosign_tokens
            .filter(
              (t): t is { cosign_token: { track: CollectedLegacyTrack } } =>
                !!t.cosign_token?.track,
            )
            .map(({ cosign_token }) => cosign_token.track),
        ]);
        setCrTokensOffset((prev) => prev + owned_cr_tokens.length);
        setCrAlbumsOffset((prev) => prev + owned_cr_albums.length);
      }
    } catch (_error) {
      toast.error("We're having trouble loading more releases");
    } finally {
      setIsLoadingItems(false);
    }
  }, [
    fetchedAllCollection,
    fetchedCrAlbums,
    fetchedCrTokens,
    fetchedOwnedLegacyTracks,
    user,
    crAlbumsOffset,
    crTokensOffset,
    setCrAlbumsOffset,
    setCrTokensOffset,
    setFetchedCollection,
    setFetchedAllCollection,
    setFetchedCrAlbums,
    setFetchedCrTokens,
    setFetchedOwnedLegacyTracks,
  ]);

  useEffect(() => {
    if (inView && !isLoadingItems && !fetchedAllCollection) {
      loadMoreCollection();
    }
  }, [inView, isLoadingItems, fetchedAllCollection, loadMoreCollection]);

  if (!fetchedCollection.length)
    return <EmptyGrid tab={COLLECTION} isOwner={isOwner} />;

  return (
    <GridContainer isCollection>
      {gridContent}
      {!fetchedAllCollection && <GridSkeleton ref={ref} />}
    </GridContainer>
  );
};
