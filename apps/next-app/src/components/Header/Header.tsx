"use client";

// Components
import { textVariants } from "@/components/ui/Typography";
import Link from "next/link";
import { Navigation } from "@/app/(main)/(home)/_layout/Navigation/Navigation";
import { Authentication } from "./Authentication";
import { SearchBar } from "./SearchBar/SearchBar";
import { Logo } from "../Logo";

// Hooks
import { useLogin, useLogout } from "@privy-io/react-auth";
import { usePrivyLogin } from "@/hooks/usePrivyLogin";
import { useSetActiveWallet } from "@privy-io/wagmi";
import { usePageName } from "@/hooks/usePageName";
import { usePathname } from "next/navigation";
import { useUser } from "@/store/UserContext";
import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";

// Utils
import {
  clearSessionAndLocalStorage,
  updateSessionAfterAuthentication,
} from "@/utils/session";
import { redirectToSignupFlow } from "@/utils/signup";
import { extractUserFromJwt } from "@/utils/session";
import { type Address, isAddress } from "viem";
import { cn } from "@/utils/tailwind";

// Actions
import { revalidatePathname } from "@/actions/cache";

// Constants
import {
  HOME_PAGE,
  ABOUT_PAGE,
  CREATOR_DASHBOARD_PAGE,
  SIGNUP_PAGE,
  EXPLORE_PAGE,
  FEED_PAGE,
  RELEASE_PAGE,
  TRACK_PAGE,
  LEGACY_TRACK_PAGE,
  SETTINGS_PAGE,
  PROFILE_PAGE,
  NOTIFICATIONS_PAGE,
  RELEASE_UPLOAD_CONFIRMATION_PAGE,
  RELEASE_UPLOAD_PAGE,
  RELEASE_EDIT_PAGE,
} from "@/constants/mixpanel";

// Types
import type { ISession } from "@/utils/api/session";

const PAGES_WITH_NAVIGATION_TABS = [
  RELEASE_PAGE,
  TRACK_PAGE,
  LEGACY_TRACK_PAGE,
  CREATOR_DASHBOARD_PAGE,
  SETTINGS_PAGE,
  PROFILE_PAGE,
  NOTIFICATIONS_PAGE,
  RELEASE_UPLOAD_CONFIRMATION_PAGE,
];

const HeaderContent = () => {
  const path = usePathname();
  const page = usePageName();
  const isHomePage = [HOME_PAGE, EXPLORE_PAGE, FEED_PAGE].includes(
    page as string,
  );
  const isAboutPage = page === ABOUT_PAGE;
  const isSignupPage = page === SIGNUP_PAGE;
  const isDashboard = page === CREATOR_DASHBOARD_PAGE;
  const isRecordPage = [RELEASE_PAGE, TRACK_PAGE, LEGACY_TRACK_PAGE].includes(
    page ?? "",
  );
  const isUploadFlow = [
    RELEASE_UPLOAD_PAGE,
    RELEASE_UPLOAD_CONFIRMATION_PAGE,
    RELEASE_EDIT_PAGE,
  ].includes(page ?? "");
  const showNavigationTabs = page && PAGES_WITH_NAVIGATION_TABS.includes(page);

  const { setActiveWallet } = useSetActiveWallet();
  const { session, setUserIsLoading, setSession, resetUserContext } = useUser();
  const { wallets, setLoginError } = usePrivyLogin();
  const router = useRouter();

  useLogin({
    onComplete: async ({ user, isNewUser }) => {
      const handleSession = (session: ISession | null) => {
        setSession(session);
        setUserIsLoading(false);
        const jwt = session?.jwt || localStorage.getItem("hasuraJwt");
        const { name, handle } = extractUserFromJwt(jwt) as {
          name: string;
          handle: string;
        };

        if (
          (isNewUser || isAddress(name) || isAddress(handle)) &&
          !isSignupPage
        ) {
          redirectToSignupFlow(router);
        }
      };

      const address = user.wallet?.address as Address;
      if (wallets[0]) {
        setActiveWallet(wallets[0]);
      }

      if (session?.address?.toLowerCase() === address?.toLowerCase()) {
        // use cookie session directly
        handleSession(session);
      } else {
        setUserIsLoading(true);
        updateSessionAfterAuthentication(user, true).then(
          (session: ISession | null) => {
            handleSession(session);
            revalidatePathname(path);
            if (isHomePage || isDashboard) {
              router.refresh(); // refresh so server components on homepage/dashboard reset
            }
          },
        );
      }
    },
    onError: (error) => {
      setLoginError(error);
      setUserIsLoading(false);
    },
  });

  useLogout({
    onSuccess: () => {
      resetUserContext();
      clearSessionAndLocalStorage().then(() => {
        revalidatePathname(path);
        if (isHomePage || isDashboard) {
          router.refresh(); // refresh so server components on homepage/dashboard reset
        }
      });
    },
  });

  // Redirect to onboarding flow for users who haven't completed it
  useEffect(() => {
    if (session && !session.isOnboarded && !isSignupPage) {
      redirectToSignupFlow(router);
    }
  }, [session, isSignupPage, router]);

  return (
    <nav
      className={cn(
        "fixed top-0 inset-x-0 z-50 flex h-16 px-4",
        isSignupPage && "!bg-transparent",
        isAboutPage
          ? "bg-[#181818]/90 border-b border-[var(--palette-border)] backdrop-blur-sm shadow-md"
          : "bg-[var(--palette-background)]",
        (isUploadFlow || isRecordPage) &&
          "border-b border-[var(--palette-border)]",
      )}
    >
      <div className="mx-auto flex w-full max-w-[1972px] items-center justify-between">
        <div className="flex items-center gap-4">
          <Logo width={28} height={28} />
          {!isSignupPage && <SearchBar />}
          {showNavigationTabs && (
            <Navigation
              variant="compact"
              isSticky={false}
              className="hidden sm:block"
            />
          )}
        </div>
        <div className="flex items-center gap-6">
          {isHomePage && !session && (
            <Link
              href="/about"
              className={cn(
                textVariants({ variant: "actionCaption" }),
                "hover:text-primary hidden min-[690px]:block",
              )}
            >
              About
            </Link>
          )}
          <Authentication />
        </div>
      </div>
    </nav>
  );
};

export const Header = () => (
  <Suspense>
    <HeaderContent />
  </Suspense>
);
