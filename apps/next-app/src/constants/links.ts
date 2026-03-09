// Utils
import { IS_LOCAL_ENV, IS_PREVIEW_ENV, IS_PROD_ENV } from "./env";

// External
const BASESCAN_MAINNET_URL = "https://basescan.org/";
const BASESCAN_SEPOLIA_URL = "https://sepolia.basescan.org/";
export const BASESCAN_URL = IS_PROD_ENV
  ? BASESCAN_MAINNET_URL
  : BASESCAN_SEPOLIA_URL;

// Catalog
export const CATALOG_URL = IS_LOCAL_ENV
  ? "http://localhost:3000/"
  : IS_PREVIEW_ENV
    ? `https://${process.env.VERCEL_URL}/`
    : "https://catalog.works/";
export const CATALOG_PROD_URL = "https://catalog.works/";
export const MARKETPLACE_URL = "https://legacy.catalog.works/";
export const ABOUT_LINKS = {
  ABOUT: {
    text: "About",
    link: "/about",
  },
  X: {
    text: "X",
    link: "https://x.com/catalogworks",
    iconSrc: "/assets/icons/logos/x.svg",
  },
  DISCORD: { text: "Discord", link: "https://catalog.community" },
  INSTAGRAM: {
    text: "Instagram",
    link: "https://instagram.com/catalogworks",
    iconSrc: "/assets/icons/logos/instagram.svg",
  },
  BLOG: {
    text: "Liner Notes",
    link: "https://notes.catalog.works/",
    iconSrc: "/assets/icons/logos/liner-notes.svg",
  },
  HELP: { text: "Help", link: "https://faq.catalog.community" },
  JOBS: { text: "Jobs", link: "https://jobs.catalog.community/" },
  FEEDBACK: { text: "Feedback", link: "https://feedback.catalog.community" },
  PRIVACY: { text: "Privacy", link: `${CATALOG_URL}privacy` },
  TERMS: { text: "Terms", link: `${CATALOG_URL}terms` },
};

export const REFERRAL_REWARDS_FAQ =
  "https://www.notion.so/catalogworks/Catalog-FAQ-85221f0627554870a73f2b0e711ee69b?source=copy_link#2328c14b1b0b80709e95cecf611ac366";

const ABOUT_LINK_TYPES = [
  ABOUT_LINKS.X.text,
  ABOUT_LINKS.DISCORD.text,
  ABOUT_LINKS.INSTAGRAM.text,
  ABOUT_LINKS.BLOG.text,
  ABOUT_LINKS.HELP.text,
  ABOUT_LINKS.JOBS.text,
  ABOUT_LINKS.FEEDBACK.text,
  ABOUT_LINKS.PRIVACY.text,
  ABOUT_LINKS.TERMS.text,
] as const;

export type AboutLinkTypes = (typeof ABOUT_LINK_TYPES)[number];
