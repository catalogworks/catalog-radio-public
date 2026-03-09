"use client";

// Hooks
import { usePageName } from "@/hooks/usePageName";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useAccount } from "wagmi";

// Utils
import { identify, trackPageView } from "@/utils/events/client";
import { extractUserFromJwt } from "@/utils/session";
import { getUserPropertyType } from "@/utils/tracking";
import { captureException } from "@sentry/nextjs";

export const Tracking = () => {
  const page = usePageName();
  const pathname = usePathname();
  const { address } = useAccount();
  const userId = address?.toLowerCase();

  useEffect(() => {
    const identifyUser = async () => {
      try {
        if (userId) {
          const jwt = localStorage.getItem("hasuraJwt");
          const user = extractUserFromJwt(jwt);
          const userProperty = getUserPropertyType(user);
          await identify(userId, userProperty);
        }
      } catch (e) {
        captureException(e);
        console.error(e);
      }
    };
    identifyUser();

    window.addEventListener("jwtUpdated", identifyUser as EventListener);
    return () => {
      window.removeEventListener("jwtUpdated", identifyUser as EventListener);
    };
  }, [userId]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: trackPageView() is triggered on every route change
  useEffect(() => {
    const handlePageView = async () => {
      try {
        await trackPageView({ page });
      } catch (e) {
        captureException(e);
        console.error(e);
      }
    };
    handlePageView();
  }, [pathname]);

  return <></>;
};
