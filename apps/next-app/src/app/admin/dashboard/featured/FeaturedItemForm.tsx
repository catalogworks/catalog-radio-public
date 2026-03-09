"use client";

// Components
import { Button } from "@/components/ui/Button";
import { Form } from "@/components/ui/Form";
import { FeaturedItemDescriptionInput } from "./FeaturedItemDescriptionInput";
import { RecordUrlInput } from "../catalog-selects/RecordUrlInput";
import { ImagePositionButton } from "./ImagePositionButton";

// Hooks
import { useFetchRecordIdByUrl } from "@/hooks/useFetchRecordIdByUrl";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/store/UserContext";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

// Utils
import { addFeaturedItem, getFeaturedItems } from "@/utils/admin";
import { getImageUrl, getPostBySlug } from "@/utils/sanity";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

// Types
import {
  FEATURED_ITEM_FORM_SCHEMA,
  type FeaturedItemFormValues,
} from "@/constants/forms/admin";

export const FeaturedItemForm = () => {
  const { jwt, userId, userIsLoading, userError } = useUser();

  const [addingFeaturedItem, setAddingFeaturedItem] = useState(false);
  const [highestOrder, setHighestOrder] = useState(0);

  const fetchFeaturedItems = async () => {
    const { highestOrder } = await getFeaturedItems();
    setHighestOrder(highestOrder ?? 0);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: fetch featured items on mount
  useEffect(() => {
    fetchFeaturedItems();
  }, []);

  const form = useForm<FeaturedItemFormValues>({
    resolver: zodResolver(FEATURED_ITEM_FORM_SCHEMA),
    defaultValues: { url: "", description: "", imagePosition: "center" },
  });
  const { control, handleSubmit, reset, watch } = form;
  const { url, description, imagePosition } = watch();
  const storySlug = url.split("/").pop();

  // fetch release
  const {
    releaseId,
    invalidUrl: invalidRecordUrl,
    foundRecord,
    fetchingRecord,
  } = useFetchRecordIdByUrl(url);

  // fetch liner notes story
  const { data: story, isLoading: fetchingStory } = useQuery({
    queryKey: ["get-post-by-slug", storySlug],
    queryFn: () => (storySlug ? getPostBySlug(storySlug) : null),
    enabled: !!storySlug,
  });
  const invalidStoryUrl = !story && !fetchingStory;

  const submitDisabled =
    userIsLoading ||
    !!userError ||
    !description ||
    (invalidRecordUrl && invalidStoryUrl) ||
    addingFeaturedItem ||
    fetchingRecord ||
    fetchingStory;

  useEffect(() => {
    if (story?.excerpt && !description) {
      form.setValue("description", story.excerpt);
    }
  }, [story, description, form.setValue]);

  const onSubmit = async (values: FeaturedItemFormValues) => {
    setAddingFeaturedItem(true);

    try {
      if (!userId || !jwt) throw new Error("Login to add a featured item");
      if (!releaseId && !story)
        throw new Error("No release or story found at this URL");

      // biome-ignore lint/suspicious/noImplicitAnyLet: <explanation>
      let item;

      const { description, imagePosition } = values;

      if (releaseId) {
        item = await addFeaturedItem({
          jwt,
          image_position: imagePosition,
          release: {
            type: "release",
            order: highestOrder + 1,
            release_id: releaseId,
            description,
          },
        });
      } else if (story) {
        item = await addFeaturedItem({
          jwt,
          image_position: imagePosition,
          story: {
            type: "story",
            order: highestOrder + 1,
            title: story?.title as string, // all liner notes stories should have a title
            description,
            image_uri: getImageUrl(story.coverImage as string), // all liner notes stories should have a cover image
            url,
          },
        });
      }
      await fetchFeaturedItems();
      if (!item) throw new Error("Failed to add featured item");
      reset();
      toast.success(`Added ${item.type}: ${item.title} to Catalog Selects`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setAddingFeaturedItem(false);
    }
  };
  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex items-start gap-4"
      >
        <RecordUrlInput
          control={control}
          name="url"
          placeholder="Paste featured item URL"
          disabled={addingFeaturedItem}
          loadingItem={fetchingRecord || fetchingStory}
          invalidUrl={!!url && !foundRecord && !story}
          foundItem={!!foundRecord || !!story}
        />
        <FeaturedItemDescriptionInput
          control={control}
          disabled={addingFeaturedItem}
        />
        <div className="flex items-center gap-2">
          <ImagePositionButton
            onClick={() => form.setValue("imagePosition", "top")}
            active={imagePosition === "top"}
            disabled={addingFeaturedItem}
            position="top"
          />
          <ImagePositionButton
            onClick={() => form.setValue("imagePosition", "center")}
            active={imagePosition === "center"}
            disabled={addingFeaturedItem}
            position="center"
          />
          <ImagePositionButton
            onClick={() => form.setValue("imagePosition", "bottom")}
            active={imagePosition === "bottom"}
            disabled={addingFeaturedItem}
            position="bottom"
          />
        </div>
        <Button type="submit" disabled={submitDisabled} className="w-fit p-3">
          {addingFeaturedItem ? "Adding..." : "Add featured item"}
        </Button>
      </form>
    </Form>
  );
};
