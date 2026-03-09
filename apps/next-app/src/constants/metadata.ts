// Constants
import { CATALOG_URL } from "@/constants/links";

// site metadata
export const SITE_NAME = "Catalog";
export const SITE_DESCRIPTION = "Create, share, and earn more from your music";
const OG_IMAGE =
  "https://catalog.myfilebase.com/ipfs/QmY17nHzCFpQ2GcQTkFbu7sFSWLihJ1MS88ioibfZHwabD";
export const SITE_ICONS = [
  {
    rel: "icon",
    url: "/assets/favicon.ico",
    sizes: "48x48",
  },
  {
    rel: "icon",
    url: "/assets/favicon-32x32.png",
    sizes: "32x32",
    type: "image/png",
  },
  {
    rel: "icon",
    url: "/assets/favicon-16x16.png",
    sizes: "16x16",
    type: "image/png",
  },
  {
    rel: "apple-touch-icon",
    sizes: "180x180",
    url: "/assets/apple-touch-icon.png",
  },
];
export const BASE_OG = { siteName: SITE_NAME, images: [{ url: OG_IMAGE }] };
export const MANIFEST_FILE_PATH = "/assets/manifest.json";

// JSON-LD
const LOGO = {
  "@type": "ImageObject" as const,
  url: OG_IMAGE,
  width: "1156",
  height: "607",
};

export const ORGANIZATION = {
  "@type": "Organization" as const,
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: CATALOG_URL,
  sameAs: [
    "https://twitter.com/catalogworks",
    "https://instagram.com/catalogworks",
    "https://github.com/catalogworks",
    "https://linkedin.com/company/catalogworks",
  ],
  logo: LOGO,
  foundingDate: "2021",
  legalName: "Catalog Records Inc.",
  contactPoint: {
    "@type": "ContactPoint" as const,
    contactType: "Support",
    email: "help@catalog.works",
    availableLanguage: ["English"],
  },
  keywords: [
    "music platform",
    "music marketplace",
    "music streaming",
    "music catalog",
    "music discovery",
    "music technology",
    "music innovation",
    "artist platform",
    "music sales",
    "music nft",
    "bandcamp",
    "soundcloud",
    "nina",
    "tidal",
    "spotify",
    "apple music",
    "amazon music",
    "youtube music",
    "digital music",
    "web3 music",
    "onchain music",
    "blockchain music",
    "independent music",
  ],
  knowsAbout: [
    "music",
    "digital music sales",
    "music technology",
    "web3 music",
  ],
};

export const WEBSITE = {
  "@type": "WebSite" as const,
  name: SITE_NAME,
  url: CATALOG_URL,
  description: SITE_DESCRIPTION,
  publisher: ORGANIZATION,
  inLanguage: "en-US",
  potentialAction: [
    {
      "@type": "ListenAction" as const,
      target: {
        "@type": "EntryPoint" as const,
        urlTemplate: `${CATALOG_URL}explore`,
      },
    },
    {
      "@type": "CreateAction" as const,
      target: {
        "@type": "EntryPoint" as const,
        urlTemplate: `${CATALOG_URL}upload`,
      },
    },
    {
      "@type": "FollowAction" as const,
      target: {
        "@type": "EntryPoint" as const,
        urlTemplate: `${CATALOG_URL}feed`,
      },
    },
  ],
};

export const BASE_JSON_LD = {
  "@context": "https://schema.org" as const,
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: CATALOG_URL,
  image: LOGO,
  thumbnailUrl: OG_IMAGE,
  publisher: ORGANIZATION,
  isPartOf: WEBSITE,
  inLanguage: "en-US",
};

// page metadata
export const EXPLORE = {
  title: "Explore",
  description: "Find something new on Catalog",
};
export const FEED = {
  title: "Feed",
  description: "Follow your favorites on Catalog",
};
export const ABOUT = {
  title: "About",
  description:
    "Catalog is designed to help you create, share, and earn more from your music",
};
export const NOTIFICATIONS = {
  title: "Notifications",
  description: "View your account activity on Catalog",
};
export const SETTINGS = {
  title: "Settings",
  description: "Manage your account settings on Catalog",
};
export const DASHBOARD = {
  title: "Dashboard",
  description: "Manage your earnings and releases on Catalog",
};
