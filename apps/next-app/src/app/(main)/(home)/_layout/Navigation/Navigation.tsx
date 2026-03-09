"use client";

// Components
import { NavigationTabs } from "./NavigationTabs";

// Hooks
import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { usePageName } from "@/hooks/usePageName";

// Constants
import { EXPLORE_PAGE, FEED_PAGE, HOME_PAGE } from "@/constants/mixpanel";
import { HomePageNavigationTabs } from "@/types/homepage";
const { HOME, FEED, EXPLORE } = HomePageNavigationTabs;

// Utils
import { cn } from "@/utils/tailwind";

interface NavigationProps {
  isSticky?: boolean;
  variant?: "default" | "compact";
  className?: string;
}

export const Navigation = ({
  className,
  variant,
  isSticky = true,
}: NavigationProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const page = usePageName();
  const initialTab =
    page === EXPLORE_PAGE
      ? EXPLORE
      : page === FEED_PAGE
        ? FEED
        : page === HOME_PAGE
          ? HOME
          : undefined;

  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const [showHeaderNav, setShowHeaderNav] = useState(false);
  const mainNavRef = useRef<HTMLDivElement>(null);

  const handleTabClick = useCallback(
    (newTab: string) => {
      setTab(newTab as HomePageNavigationTabs);
      const newPath = `/${newTab === EXPLORE ? "explore" : newTab === FEED ? "feed" : ""}`;
      router.push(newPath);
    },
    [router],
  );

  useEffect(() => {
    if (!isSticky) {
      return;
    }
    const handleScroll = () => {
      if (!mainNavRef.current) return;

      const navPosition = mainNavRef.current.getBoundingClientRect();
      // Show the header nav when the main nav is above the visible viewport
      setShowHeaderNav(navPosition.bottom <= 72); // 72px is just above the header height
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isSticky]);

  return (
    <>
      {/* Header Navigation Container - positioned to align with search bar */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-50 hidden h-16 overflow-hidden md:block"
        aria-hidden={!showHeaderNav}
      >
        <div className="mx-auto flex h-full w-full max-w-[1972px] items-center px-4">
          <div className="flex items-center gap-4">
            {/* Spacer to match logo + search bar width */}
            <div className="w-full sm:w-[518px] [@media(min-width:1972px)]:w-[504px]" />
            {/* Navigation content - slides up from below */}
            <div
              className={cn(
                "transition-all duration-200 linear pointer-events-auto",
                showHeaderNav
                  ? "translate-y-0 opacity-100"
                  : "translate-y-16 opacity-0",
              )}
            >
              <NavigationTabs
                activeTab={tab}
                onTabChange={handleTabClick}
                pathname={pathname}
                variant="compact"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav
        ref={mainNavRef}
        className={cn(
          className ||
            "relative z-10 mx-auto sm:mt-20 mt-16 w-full lg:max-w-[1720px] bg-[var(--palette-background)] py-4 px-4 sm:px-8 lg:px-15",
        )}
      >
        <NavigationTabs
          activeTab={tab}
          pathname={pathname}
          onTabChange={handleTabClick}
          variant={variant}
        />
      </nav>
    </>
  );
};
