"use client";

// Components
import { Text } from "@/components/ui/Typography";
import { GridSkeleton } from "@/components/Grid/GridSkeleton";
import { TagsGridContainer } from "./TagsGridContainer";
import { CustomError } from "@/components/CustomError";

// Hooks
import { useEffect, useState, useCallback } from "react";
import { useInView } from "react-intersection-observer";

// Utils
import { getReleasesWithTag, getReleasesForAllTags } from "@/utils/tags";
import { processGridItems } from "@/components/Grid/GridItem";
import { createQueue } from "@/utils/musicPlayer";
import { setContext, captureException } from "@sentry/nextjs";

// Types
import type { TagRelease } from "@/types/selectors";

const FETCH_LIMIT = 15;

type FetchError = { message: string; code?: string };
type TagInfo = { name: string; count: number };
type TagsGridProps = {
  tagId?: string;
  tagInfo: TagInfo;
  releases: TagRelease[];
};

export const TagsGrid = ({ tagId, tagInfo, releases }: TagsGridProps) => {
  const [fetchedReleases, setFetchedReleases] = useState(releases);
  const [loadingReleases, setLoadingReleases] = useState(false);
  const [fetchedAllReleases, setFetchedAllReleases] = useState(
    releases?.length < FETCH_LIMIT,
  );
  const [error, setError] = useState<FetchError | null>(null);

  useEffect(() => {
    setFetchedReleases(releases);
    setFetchedAllReleases(releases?.length < FETCH_LIMIT);
    setError(null);
  }, [releases]);

  const { inView, ref } = useInView();
  const queue = createQueue(fetchedReleases);

  const gridContent = processGridItems({ records: fetchedReleases, queue });

  const loadMoreReleases = useCallback(async () => {
    if (fetchedAllReleases) return;
    try {
      let newReleases: TagRelease[];
      setError(null);
      setLoadingReleases(true);
      if (tagId) {
        const res = await getReleasesWithTag(tagId, fetchedReleases.length);
        newReleases = res?.releases || [];
      } else {
        const offset = fetchedReleases.length;
        const res = await getReleasesForAllTags(offset);
        newReleases = res?.releases || [];
      }

      if (!newReleases.length) setFetchedAllReleases(true);
      else
        setFetchedReleases((prevReleases) => [...prevReleases, ...newReleases]);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      setError({ message: errorMessage });
      console.error("Error loading more releases:", error);
      setContext("tagId", { tagId });
      captureException(error);
    } finally {
      setLoadingReleases(false);
    }
  }, [fetchedAllReleases, fetchedReleases.length, tagId]);

  useEffect(() => {
    if (inView && !loadingReleases && !fetchedAllReleases) {
      loadMoreReleases();
    }
  }, [inView, loadingReleases, fetchedAllReleases, loadMoreReleases]);

  const showGridSkeleton = !fetchedAllReleases;

  return (
    <section className="mx-auto w-full pb-4 md:max-w-[1250px]">
      <div className="sticky top-15 z-50 bg-background pb-3 pt-4">
        <div className="flex items-center gap-3">
          <Text className="text-sm text-foreground">
            {tagInfo?.name || "All tags"}
          </Text>
          <div className="h-[10px] w-[1px] bg-muted-foreground/20" />
          <Text variant="caption">
            {tagInfo?.count} {"  "}
            {tagInfo?.count === 1 ? "release" : "releases"}
          </Text>
        </div>
      </div>
      <TagsGridContainer>
        {error && (
          <CustomError error={error.message} className="col-span-full" />
        )}
        {fetchedReleases.length > 0 && gridContent}
        {showGridSkeleton && <GridSkeleton ref={ref} />}
      </TagsGridContainer>
    </section>
  );
};
