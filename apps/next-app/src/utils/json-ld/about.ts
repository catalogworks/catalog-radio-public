// Constants
import { ABOUT, ORGANIZATION, BASE_JSON_LD } from "@/constants/metadata";

// Types
import type { AboutPage, WithContext } from "schema-dts";

export const getAboutJsonLd = (): WithContext<AboutPage> => ({
  ...BASE_JSON_LD,
  "@type": "AboutPage",
  name: ABOUT.title,
  description: ABOUT.description,
  mainEntity: ORGANIZATION,
  keywords: [
    "about catalog",
    "what is catalog",
    "catalog works",
    "catalog music",
    "catalog records",
  ],
});
