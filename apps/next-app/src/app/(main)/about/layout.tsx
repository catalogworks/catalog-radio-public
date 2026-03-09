// Components
import { AboutLayout } from "@/components/pages/About/AboutLayout";

// Constants
import { ABOUT, BASE_OG } from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";

// Types
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...ABOUT,
  openGraph: { ...BASE_OG, ...ABOUT, url: `${CATALOG_URL}about` },
};

const AboutPageLayout = async ({ children }: { children: React.ReactNode }) => {
  return <AboutLayout>{children}</AboutLayout>;
};

export default AboutPageLayout;
