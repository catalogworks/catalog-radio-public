// Constants
import { BASE_JSON_LD, FEED } from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";

// Types
import type { CollectionPage, WithContext } from "schema-dts";

export const getFeedJsonLd = (): WithContext<CollectionPage> => ({
  ...BASE_JSON_LD,
  "@type": "CollectionPage",
  name: FEED.title,
  description: FEED.description,
  url: `${CATALOG_URL}feed`,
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
        name: "Feed",
        item: `${CATALOG_URL}feed`,
      },
    ],
  },
  mainEntity: {
    "@type": "ItemList",
    name: "Activity",
    description: "Activity from people you follow",
    itemListOrder: "https://schema.org/ItemListOrderDescending",
  },
});
