"use client";

// Components
import { processGridItems } from "@/components/Grid/GridItem";
import { GridSkeleton } from "@/components/Grid/GridSkeleton";
import { GridContainer } from "./GridContainer";
import { EmptyGrid } from "./EmptyGrid";

// Hooks
import { useState, useEffect, useCallback, useMemo } from "react";
import { useInView } from "react-intersection-observer";

// Utils
import {
  getReleasesWithLimit,
  getLegacyTracksWithLimit,
} from "@/utils/api/profiles";
import { createQueue } from "@/utils/musicPlayer";
import { toast } from "sonner";

// Constants
import { ProfileNavigationTabs } from "@/types/profile";
import { FETCH_LIMIT } from "@/constants/profile";

// Types
import type {
  CatalogLegacyTrack,
  CatalogRelease,
  UserProfile,
} from "@/types/selectors";

const { RELEASES } = ProfileNavigationTabs;

type ReleasesGridProps = {
  user: UserProfile;
  isOwner: boolean;
  releases: CatalogRelease[];
  legacyTracks: CatalogLegacyTrack[];
};

export const ReleasesGrid = ({
  user,
  isOwner,
  releases,
  legacyTracks,
}: ReleasesGridProps) => {
  // * Releases
  const [fetchedReleases, setFetchedReleases] =
    useState<CatalogRelease[]>(releases);
  const [fetchedLegacyTracks, setFetchedLegacyTracks] =
    useState<CatalogLegacyTrack[]>(legacyTracks);
  const [fetchedAllReleases, setFetchedAllReleases] = useState(
    releases?.length < FETCH_LIMIT,
  );
  const [fetchedAllLegacyTracks, setFetchedAllLegacyTracks] = useState(false);

  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const { ref, inView } = useInView();
  const { handle, is_label } = user;

  const queue = useMemo(
    () => createQueue([...fetchedReleases, ...fetchedLegacyTracks]),
    [fetchedReleases, fetchedLegacyTracks],
  );

  const gridContent = useMemo(
    () =>
      processGridItems({
        records: [...fetchedReleases, ...fetchedLegacyTracks],
        queue,
      }),
    [fetchedReleases, fetchedLegacyTracks, queue],
  );

  const loadMoreReleases = useCallback(async () => {
    if (fetchedAllReleases) return;
    try {
      setIsLoadingItems(true);
      const newReleases = await getReleasesWithLimit({
        handle,
        offset: fetchedReleases.length,
      });

      const noMoreReleases = !newReleases?.length;
      if (noMoreReleases) {
        setFetchedAllReleases(true);
      } else {
        setFetchedReleases((prevReleases) => [...prevReleases, ...newReleases]);
      }
    } catch (_error) {
      toast.error("We're having trouble loading some releases");
    } finally {
      setIsLoadingItems(false);
    }
  }, [handle, fetchedReleases.length, fetchedAllReleases]);

  const loadMoreLegacyTracks = useCallback(async () => {
    if (fetchedAllLegacyTracks) return;
    try {
      setIsLoadingItems(true);
      const newLegacyTracks = await getLegacyTracksWithLimit({
        handle,
        offset: fetchedLegacyTracks.length,
      });

      const noMoreLegacyTracks = !newLegacyTracks?.length;
      if (noMoreLegacyTracks) {
        setFetchedAllLegacyTracks(true);
      } else {
        setFetchedLegacyTracks((prevTracks) => [
          ...prevTracks,
          ...newLegacyTracks,
        ]);
      }
    } catch (_error) {
      toast.error("We're having trouble loading some tracks");
    } finally {
      setIsLoadingItems(false);
    }
  }, [handle, fetchedLegacyTracks.length, fetchedAllLegacyTracks]);

  useEffect(() => {
    if (inView && !isLoadingItems) {
      if (!fetchedAllReleases) {
        loadMoreReleases();
      } else if (!fetchedAllLegacyTracks) {
        loadMoreLegacyTracks();
      }
    }
  }, [
    inView,
    isLoadingItems,
    fetchedAllReleases,
    fetchedAllLegacyTracks,
    loadMoreReleases,
    loadMoreLegacyTracks,
  ]);

  const canLoadMore =
    fetchedReleases.length < FETCH_LIMIT &&
    fetchedLegacyTracks.length < FETCH_LIMIT;

  const showGridSkeleton =
    !fetchedAllReleases || (!fetchedAllLegacyTracks && !canLoadMore);

  if (!fetchedReleases.length && !fetchedLegacyTracks.length)
    return <EmptyGrid tab={RELEASES} isOwner={isOwner} isLabel={is_label} />;

  return (
    <GridContainer>
      {gridContent}
      {showGridSkeleton && <GridSkeleton ref={ref} />}
    </GridContainer>
  );
};
