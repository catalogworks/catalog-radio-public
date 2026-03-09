// Utils
import { captureException, setContext } from "@sentry/nextjs";
import { revalidatePathname } from "@/actions/cache";
import { makeGqlRequest } from "./requests";
import { toast } from "sonner";

// Types
import {
  AddFeaturedItemDocument,
  AddSelectedRecordDocument,
  GetFeaturedItemsDocument,
  RemoveFeaturedItemDocument,
  RemoveSelectedRecordDocument,
  type AddSelectedRecordMutation,
} from "@/gql/types/__generated__/hasura/graphql";
import type {
  FeaturedItem,
  FeaturedReleaseInsertInput,
  FeaturedStoryInsertInput,
} from "@/types/selectors";
import type { FeaturedItemImagePosition } from "@/constants/forms/admin";
import type { Address } from "viem";

const revalidatePaths = () => {
  revalidatePathname("/admin/dashboard/catalog-selects");
  revalidatePathname("/admin/dashboard/featured");
  revalidatePathname("/about");
  revalidatePathname("/");
  revalidatePathname("/home");
};

export const addSelectedRecord = async ({
  releaseId,
  trackId,
  userId,
  jwt,
}: { releaseId?: string; trackId?: string; userId: Address; jwt: string }) => {
  try {
    const type = releaseId ? "release" : "track";
    // prevents attempting to feature both a track and a release
    const computedTrackId = trackId && releaseId ? undefined : trackId;
    const res = await makeGqlRequest({
      operation: AddSelectedRecordDocument,
      vars: { userId, type, releaseId, trackId: computedTrackId },
      jwt,
    });

    revalidatePaths();

    const selecta = res?.data?.insert_catalog_selects_one as NonNullable<
      AddSelectedRecordMutation["insert_catalog_selects_one"]
    >;
    const { release, track } = selecta;
    const recordTitle = release?.title || track?.title;
    const creatorName = release?.creator?.name || track?.artist?.name;
    return { recordTitle, creatorName };
  } catch (error) {
    setContext("addSelectedRecord() args", { trackId, releaseId, userId });
    captureException(error);
    throw error;
  }
};

export const removeSelectedRecord = async (id: string, jwt: string) => {
  try {
    await makeGqlRequest({
      operation: RemoveSelectedRecordDocument,
      vars: { id },
      jwt,
    });
    toast.success("Removed selected record");
    revalidatePaths();
  } catch (error) {
    setContext("catalog_selects ID", { id });
    captureException(error);
    toast.error("Failed to remove selected record");
    throw error;
  }
};

type AddFeaturedItemProps = {
  jwt: string;
  image_position: FeaturedItemImagePosition;
} & (
  | { release: FeaturedReleaseInsertInput; story?: undefined }
  | { story: FeaturedStoryInsertInput; release?: undefined }
);

export const addFeaturedItem = async ({
  jwt,
  image_position,
  release,
  story,
}: AddFeaturedItemProps) => {
  try {
    if (release) {
      const res = await makeGqlRequest({
        operation: AddFeaturedItemDocument,
        vars: { featuredItem: { ...release, image_position } },
        jwt,
      });
      const featuredRelease = res?.data?.insert_featured_items_one?.release;
      revalidatePaths();
      return { type: "release", title: featuredRelease?.title };
    }
    if (story) {
      const res = await makeGqlRequest({
        operation: AddFeaturedItemDocument,
        vars: { featuredItem: { ...story, image_position } },
        jwt,
      });
      const featuredStory = res?.data?.insert_featured_items_one;
      revalidatePaths();
      return { type: "story", title: featuredStory?.title };
    }
  } catch (error) {
    setContext("addFeaturedItem() args", { release, story });
    captureException(error);
    throw error;
  }
};

export const removeFeaturedItem = async (id: string, jwt: string) => {
  try {
    await makeGqlRequest({
      operation: RemoveFeaturedItemDocument,
      vars: { id },
      jwt,
    });
    revalidatePaths();
  } catch (error) {
    setContext("featured_items ID", { id });
    captureException(error);
    throw error;
  }
};

export const getFeaturedItems = async () => {
  // TODO - error handling
  const res = await makeGqlRequest({ operation: GetFeaturedItemsDocument });
  const featuredItems = res.data?.featured_items as FeaturedItem[];
  const highestOrder = featuredItems.reduce(
    (max, item) => Math.max(max, item.order),
    0,
  );
  return { featuredItems, highestOrder };
};
