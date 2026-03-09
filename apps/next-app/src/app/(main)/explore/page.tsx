// Components
import { SidebarProvider } from "@/components/ui/Sidebar";
import { Suspense } from "react";
import {
  TagsSidebar,
  MobileTagsSidebar,
} from "./_components/sidebar/TagsSidebar";
import { TagsSidebarSkeleton } from "./_components/sidebar/TagsSidebarSkeleton";
import { TagsGridSkeleton } from "./_components/grid/TagsGridSkeleton";
import { TagsGridSection } from "./_components/grid/TagsGridSection";
import { FilterTagsButtonSkeleton } from "./_components/sidebar/FilterTagsButton";
import { JsonLd } from "@/components/JsonLd";

// Utils
import {
  getAllTagsWithCount,
  getReleaseCountForTag,
  getTotalNumReleases,
} from "@/utils/tags";
import { getExploreJsonLd } from "@/utils/json-ld/explore";
import { redirect } from "next/navigation";

// Constants
import { BASE_OG, EXPLORE } from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";

// Types
import { type UUID, uuidSchema } from "@/types/misc";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...EXPLORE,
  openGraph: { ...BASE_OG, ...EXPLORE, url: `${CATALOG_URL}explore` },
};

const getTagsData = async () => {
  const [numTotalReleases, tags] = await Promise.all([
    getTotalNumReleases(),
    getAllTagsWithCount(),
  ]);

  const sortedTags = [...(tags ?? [])].sort(
    (a, b) => getReleaseCountForTag(b) - getReleaseCountForTag(a),
  );

  return { numTotalReleases, sortedTags };
};

const TagsGrid = async ({ selectedTagId }: { selectedTagId?: UUID }) => {
  const { numTotalReleases, sortedTags } = await getTagsData();

  return (
    <TagsGridSection
      tags={sortedTags}
      tagId={selectedTagId}
      totalNumReleases={numTotalReleases ?? 0}
    />
  );
};

const SidebarContent = async ({ selectedTagId }: { selectedTagId?: UUID }) => {
  const { numTotalReleases, sortedTags } = await getTagsData();

  return (
    <TagsSidebar
      tags={sortedTags}
      currentTagId={selectedTagId}
      numTotalReleases={numTotalReleases ?? 0}
    />
  );
};

const MobileSidebarContent = async ({
  selectedTagId,
}: { selectedTagId?: UUID }) => {
  const { numTotalReleases, sortedTags } = await getTagsData();

  return (
    <MobileTagsSidebar
      tags={sortedTags}
      currentTagId={selectedTagId}
      numTotalReleases={numTotalReleases ?? 0}
    />
  );
};

type ExplorePageProps = { searchParams: Promise<{ tagId?: UUID }> };

const ExplorePage = async (props: ExplorePageProps) => {
  const { tagId } = await props.searchParams;

  let selectedTagId: UUID | undefined;

  if (tagId) {
    const result = uuidSchema.safeParse(tagId); // validate tagId if present
    if (!result.success) redirect("/explore"); // if invalid UUID, redirect to base explore page
    selectedTagId = result.data;
  }

  return (
    <>
      <JsonLd data={getExploreJsonLd(selectedTagId)} />
      <SidebarProvider>
        <div className="flex justify-between max-sm:px-4 md:pb-4 w-full">
          <Suspense fallback={<TagsSidebarSkeleton />}>
            <SidebarContent selectedTagId={selectedTagId} />
          </Suspense>
          <main className="z-10 flex-1 md:pl-6 lg:pl-8">
            <Suspense fallback={<FilterTagsButtonSkeleton />}>
              <MobileSidebarContent selectedTagId={selectedTagId} />
            </Suspense>
            <Suspense fallback={<TagsGridSkeleton />}>
              <TagsGrid selectedTagId={selectedTagId} />
            </Suspense>
          </main>
        </div>
      </SidebarProvider>
    </>
  );
};

export default ExplorePage;
