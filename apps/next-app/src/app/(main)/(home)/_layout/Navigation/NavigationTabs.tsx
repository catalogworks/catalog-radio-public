"use client";

// Components
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Separator } from "@/components/ui/Separator";
import { Fragment } from "react";
import Link from "next/link";

// Hooks
import { useUser } from "@/store/UserContext";

// Utils
import { cn } from "@/utils/tailwind";

// Types
import { HomePageNavigationTabs } from "@/types/homepage";
const { HOME, FEED, EXPLORE } = HomePageNavigationTabs;

interface NavigationTabsProps {
  variant?: "default" | "compact";
  activeTab?: string;
  pathname: string;
  onTabChange: (value: string) => void;
}

const navItems = [
  { href: HOME, text: "Home", path: "/home" },
  { href: FEED, text: "Feed", path: "/feed" },
  { href: EXPLORE, text: "Explore", path: "/explore" },
];

export const NavigationTabs = ({
  variant = "default",
  activeTab,
  pathname,
  onTabChange,
}: NavigationTabsProps) => {
  const isCompact = variant === "compact";

  const { hasNewFeedActivity } = useUser();

  return (
    <Tabs value={activeTab} onValueChange={onTabChange}>
      <TabsList className={cn(isCompact && "gap-[10px]")}>
        {navItems.map(({ href, text, path }, index) => (
          <Fragment key={href}>
            <TabsTrigger
              value={href}
              className={cn(
                "transition-none",
                isCompact ? "px-1 pb-0 " : "pb-0 text-xl",
              )}
              asChild
            >
              <Link href={path} prefetch={path !== pathname}>
                {text}{" "}
                {hasNewFeedActivity && href === FEED && (
                  <div className="my-auto ml-2 h-[5px] w-[5px] rounded-full bg-brand" />
                )}
              </Link>
            </TabsTrigger>
            {index < navItems.length - 1 && (
              <Separator orientation="vertical" className="h-5" />
            )}
          </Fragment>
        ))}
      </TabsList>
    </Tabs>
  );
};
