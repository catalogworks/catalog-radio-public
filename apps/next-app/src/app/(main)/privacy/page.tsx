// Utils
import { redirect } from "next/navigation";

// Constants
import { SITE_ICONS, SITE_NAME } from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";

export const generateMetadata = async () => {
  const title = "Catalog — Privacy Policy";
  const description = "Privacy Policy for Catalog Records Inc.";
  return {
    title,
    description,
    icons: SITE_ICONS,
    openGraph: {
      siteName: SITE_NAME,
      title,
      description,
      url: `${CATALOG_URL}privacy`,
    },
  };
};

const PrivacyPolicy = () => {
  redirect("https://privacy.catalog.wtf");
};

export default PrivacyPolicy;
