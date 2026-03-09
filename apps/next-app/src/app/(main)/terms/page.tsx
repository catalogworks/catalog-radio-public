// Utils
import { redirect } from "next/navigation";

// Constants
import { SITE_ICONS, SITE_NAME } from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";

export const generateMetadata = async () => {
  const title = "Catalog — Terms of Service";
  const description = "Terms of Service for Catalog Records Inc.";
  return {
    title,
    description,
    icons: SITE_ICONS,
    openGraph: {
      siteName: SITE_NAME,
      title,
      description,
      url: `${CATALOG_URL}terms`,
    },
  };
};

const TermsOfService = () => {
  redirect("https://terms.catalog.wtf");
};

export default TermsOfService;
