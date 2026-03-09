// Components
import { TagsGrid } from "./TagsGrid";

// Utils
import { getReleasesWithTag, getReleasesForAllTags } from "@/utils/tags";
import { setContext, captureException } from "@sentry/nextjs";
import { getReleaseCountForTag } from "@/utils/tags";

// Types
import type { TagRelease, TagWithCount } from "@/types/selectors";

type TagsGridSectionProps = {
  tagId?: string;
  tags: TagWithCount[];
  totalNumReleases: number;
};

export const TagsGridSection = async ({
  tagId,
  tags,
  totalNumReleases,
}: TagsGridSectionProps) => {
  let releases: TagRelease[] = [];
  let tagInfo = { name: "All Tags", count: 0 };

  try {
    if (tagId) {
      const releaseData = await getReleasesWithTag(tagId);

      if (releaseData) {
        releases = releaseData.releases;
        const selectedTag = tags?.find((tag) => tag.id === tagId);
        if (selectedTag) {
          const count = getReleaseCountForTag(selectedTag);
          tagInfo = { name: selectedTag.name, count };
        }
      }
    } else {
      const releaseData = await getReleasesForAllTags(0);

      if (releaseData) {
        releases = releaseData.releases;
        tagInfo.count = totalNumReleases;
      }
    }
  } catch (error) {
    console.error("Error fetching tag data:", error);
    setContext("tagId", { tagId });
    captureException(error);
  }

  return <TagsGrid tagId={tagId} tagInfo={tagInfo} releases={releases} />;
};
