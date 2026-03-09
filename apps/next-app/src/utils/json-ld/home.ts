// Constants
import {
  ABOUT,
  BASE_JSON_LD,
  DASHBOARD,
  EXPLORE,
  FEED,
  NOTIFICATIONS,
  ORGANIZATION,
  SETTINGS,
  WEBSITE,
} from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";

// Types
import type { WebPage, WithContext } from "schema-dts";

export const getHomeJsonLd = (): WithContext<WebPage> => ({
  ...BASE_JSON_LD,
  "@type": "WebPage",
  about: ORGANIZATION,
  keywords: [
    "music marketplace",
    "digital music",
    "independent artists",
    "direct support",
    "revenue sharing",
    "music collaborators",
    "music distribution",
  ],
  mainEntity: WEBSITE,
  // Highlight main navigation sections
  hasPart: [
    {
      "@type": "SiteNavigationElement",
      name: ABOUT.title,
      description: ABOUT.description,
      url: `${CATALOG_URL}about`,
      identifier: "about",
    },
    {
      "@type": "SiteNavigationElement",
      name: FEED.title,
      description: FEED.description,
      url: `${CATALOG_URL}feed`,
      identifier: "feed",
    },
    {
      "@type": "SiteNavigationElement",
      name: EXPLORE.title,
      description: EXPLORE.description,
      url: `${CATALOG_URL}explore`,
      identifier: "explore",
    },
    {
      "@type": "SiteNavigationElement",
      name: NOTIFICATIONS.title,
      description: NOTIFICATIONS.description,
      url: `${CATALOG_URL}notifications`,
      identifier: "notifications",
    },
    {
      "@type": "SiteNavigationElement",
      name: DASHBOARD.title,
      description: DASHBOARD.description,
      url: `${CATALOG_URL}dashboard`,
      identifier: "dashboard",
    },
    {
      "@type": "SiteNavigationElement",
      name: SETTINGS.title,
      description: SETTINGS.description,
      url: `${CATALOG_URL}settings`,
      identifier: "settings",
    },
  ],
});
