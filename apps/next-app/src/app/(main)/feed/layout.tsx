// Components
import { HomeLayout } from "@/components/pages/Home/HomeLayout";
import { JsonLd } from "@/components/JsonLd";

// Utils
import { getFeedJsonLd } from "@/utils/json-ld/feed";

// Constants
import { BASE_OG, FEED } from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";

// Types
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...FEED,
  openGraph: { ...BASE_OG, ...FEED, url: `${CATALOG_URL}feed` },
};

const FeedLayout = ({ children }: { children: React.ReactNode }) => (
  <HomeLayout>
    <JsonLd data={getFeedJsonLd()} />
    {children}
  </HomeLayout>
);

export default FeedLayout;
