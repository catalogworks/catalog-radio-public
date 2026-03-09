// Constants
import {
  apiVersion,
  dataset,
  projectId,
  useCdn,
  postBySlugQuery,
} from "@/constants/sanity";

// Utils
import imageUrlBuilder from "@sanity/image-url";
import { createClient } from "next-sanity";

// Types
import type { Post } from "@/types/sanity";

const getClient = (preview?: { token: string }) => {
  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn,
    perspective: "published",
  });
  if (preview) {
    if (!preview.token) {
      throw new Error(
        "Missing preview token - you must provide a token to preview draft content",
      );
    }

    return client.withConfig({
      token: preview.token,
      useCdn: false,
      ignoreBrowserTokenWarning: true,
      perspective: "previewDrafts",
    });
  }
  return client;
};

export const getPostBySlug = async (slug: string): Promise<Post> => {
  const client = getClient();
  return await client.fetch(postBySlugQuery, { slug });
};

export const getImageUrl = (image: string) => {
  const client = getClient();
  const builder = imageUrlBuilder(client);
  return builder.image(image).url();
};
