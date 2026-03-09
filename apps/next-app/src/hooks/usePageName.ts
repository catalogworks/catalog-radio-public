// Hooks
import { usePathname } from "next/navigation";

// Utils
import { getPageName } from "@/utils/path";

// returns the mixpanel page name based on the path
export const usePageName = () => {
  const path = usePathname();
  return getPageName(path);
};
