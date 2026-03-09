// Constants
import { CATALOG_PROD_URL } from "@/constants/links";

// Utils
import { getAllUserHandlesAndReleases } from "@/utils/api/users";

// Types
import type { MetadataRoute } from "next";

type changeFrequency =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Google's limit is 50,000 URLs per sitemap
  // Sitemap url count 04/30/2025
  // legacy tracks: 2,467
  // profiles: 24,190
  // crUrls: 237

  const res = await getAllUserHandlesAndReleases();

  if (!res.result) {
    return [];
  }

  const crUrls = res.result.users.flatMap((user) =>
    user.releases.map((release) => ({
      url: `${CATALOG_PROD_URL}${user.handle}/release/${release.short_url}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as changeFrequency,
      priority: 0.8,
    })),
  );

  const profiles = res.result.users.flatMap((user) => ({
    url: `${CATALOG_PROD_URL}${user.handle}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as changeFrequency,
    priority: 0.8,
  }));

  const recordsUrls = res.result.tracks.map((track) => ({
    url: `${CATALOG_PROD_URL}${track.artist.handle}/track/${track.short_url}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as changeFrequency,
    priority: 0.8,
  }));

  return [
    {
      url: CATALOG_PROD_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${CATALOG_PROD_URL}explore`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${CATALOG_PROD_URL}about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${CATALOG_PROD_URL}terms`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${CATALOG_PROD_URL}notifications`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${CATALOG_PROD_URL}feed`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...crUrls,
    ...profiles,
    ...recordsUrls,
  ];
}
