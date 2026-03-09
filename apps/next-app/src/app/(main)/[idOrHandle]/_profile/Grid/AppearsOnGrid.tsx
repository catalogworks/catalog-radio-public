"use client";

// Components
import { GridContainer } from "./GridContainer";
import { GridSkeleton } from "@/components/Grid/GridSkeleton";

// Hooks
import { useCallback, useMemo, useState, useEffect } from "react";
import { useInView } from "react-intersection-observer";

// Utils
import { getAppearsOnWithLimit } from "@/utils/api/profiles";
import { createQueue } from "@/utils/musicPlayer";
import { toast } from "sonner";
import { processGridItems } from "@/components/Grid/GridItem";

// Types
import type { AppearsOnRelease } from "@/types/selectors";
import type { Address } from "viem";

// Constants
import { FETCH_LIMIT } from "@/constants/profile";

type AppearsOnGridProps = {
  handle: string;
  initialAppearsOn: AppearsOnRelease[];
  creatorId: Address;
};

export const AppearsOnGrid = ({
  handle,
  initialAppearsOn,
  creatorId,
}: AppearsOnGridProps) => {
  // * Appears on
  const [releases, setReleases] =
    useState<AppearsOnRelease[]>(initialAppearsOn);
  const [fetchedAll, setFetchedAll] = useState(false);

  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const { ref, inView } = useInView({ threshold: 0.1, rootMargin: "200px" });

  const queue = useMemo(() => createQueue(releases), [releases]);

  const gridContent = useMemo(
    () =>
      processGridItems({
        records: releases,
        queue,
        isAppearsOn: true,
        creatorId,
      }),
    [releases, queue, creatorId],
  );

  const fetchMoreReleases = useCallback(async () => {
    if (fetchedAll) return;
    try {
      setIsLoadingItems(true);
      const newReleases = await getAppearsOnWithLimit({
        handle,
        limit: FETCH_LIMIT,
        offset: releases.length,
      });

      // filter out duplicates
      const uniqueReleases = newReleases.filter(
        (newRelease) => !releases.some(({ id }) => id === newRelease.id),
      );

      !newReleases?.length || !uniqueReleases.length
        ? setFetchedAll(true) // there's no new releases or they're all duplicates
        : setReleases((prevReleases) => [...prevReleases, ...uniqueReleases]);
    } catch (_error) {
      toast.error("We're having trouble loading more releases");
    } finally {
      setIsLoadingItems(false);
    }
  }, [handle, releases, fetchedAll]);

  // call fetchMoreReleases() when scrolled to bottom
  useEffect(() => {
    if (inView && !isLoadingItems && !fetchedAll) {
      fetchMoreReleases();
    }
  }, [inView, isLoadingItems, fetchedAll, fetchMoreReleases]);

  return (
    <GridContainer>
      {gridContent}
      {!fetchedAll && <GridSkeleton ref={ref} />}
    </GridContainer>
  );
};
