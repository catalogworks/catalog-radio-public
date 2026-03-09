// Constants
import { CATALOG_URL } from "@/constants/links";

// Types
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        disallow: [
          "/admin*",
          "/dashboard*",
          "/settings*",
          "/notifications*",
          "/upload*",
          "/onboard*",
          "/*/edit*",
          "/*/preview*",
        ],
      },
    ],
    sitemap: `${CATALOG_URL}sitemap.xml`,
  };
}
