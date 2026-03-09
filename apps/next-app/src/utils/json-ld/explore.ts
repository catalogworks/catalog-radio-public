// Constants
import { BASE_JSON_LD, EXPLORE } from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";

// Types
import type { MediaGallery, WithContext } from "schema-dts";
import type { UUID } from "@/types/misc";

export const getExploreJsonLd = (
  selectedTagId?: UUID,
): WithContext<MediaGallery> => ({
  ...BASE_JSON_LD,
  "@type": "MediaGallery",
  name: EXPLORE.title,
  description: EXPLORE.description,
  url: `${CATALOG_URL}explore${selectedTagId ? `?tagId=${selectedTagId}` : ""}`,
  breadcrumb: {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: CATALOG_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Explore",
        item: `${CATALOG_URL}explore`,
      },
    ],
  },
  keywords: [
    "music discovery",
    "music catalog",
    "music tags",
    "artists",
    "tracks",
    "albums",
    "releases",
    "genres",
    "tags",
  ],
  mainEntity: {
    "@type": "ItemList",
    name: "Releases",
    description: "Browse music by genre and tags",
    itemListOrder: "https://schema.org/ItemListOrderDescending",
  },
});
