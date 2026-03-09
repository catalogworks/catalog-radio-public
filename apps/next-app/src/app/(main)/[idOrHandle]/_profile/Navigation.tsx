"use client";

// Components
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import Link from "next/link";

// Hooks
import { useCallback, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Utils
import { getTab } from "@/utils/profile";

// Constants
import { ProfileNavigationTabs } from "@/types/profile";
const { RELEASES, APPEARS_ON, ARTISTS, COLLECTION } = ProfileNavigationTabs;

type NavigationProps = {
  showReleasesTab: boolean;
  showAppearsOnTab: boolean;
  showArtistsTab: boolean;
  hasReleases: boolean;
};

export const Navigation = ({
  showReleasesTab,
  showAppearsOnTab,
  showArtistsTab,
  hasReleases,
}: NavigationProps) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [tab, setTab] = useState(
    getTab(searchParams, showReleasesTab, hasReleases),
  );

  const createLink = useCallback(
    (href: string) => {
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.set("tab", href);
      const newPath = `${pathname}?${newSearchParams}`;
      return newPath;
    },
    [searchParams, pathname],
  );

  const navItems = useMemo(() => {
    const items = [
      {
        path: createLink(RELEASES),
        href: RELEASES,
        text: "Releases",
        show: showReleasesTab && hasReleases,
      },
      {
        path: createLink(APPEARS_ON),
        href: APPEARS_ON,
        text: "Appears on",
        show: showAppearsOnTab,
      },
      {
        path: createLink(ARTISTS),
        href: ARTISTS,
        text: "Artists",
        show: showArtistsTab,
      },
      {
        path: createLink(COLLECTION),
        href: COLLECTION,
        text: "Collection",
        show: true,
      },
    ];

    return items
      .filter(({ show }) => show)
      .map(({ href, text, path }) => ({ href, text, path }));
  }, [
    hasReleases,
    showReleasesTab,
    showAppearsOnTab,
    showArtistsTab,
    createLink,
  ]);

  const handleTabClick = (newTab: string) =>
    setTab(newTab as ProfileNavigationTabs);

  const activeIndex = navItems.findIndex(({ href }) => href === tab);

  return (
    <nav className="relative mb-4 mt-5 border-b border-border">
      <Tabs value={tab} onValueChange={handleTabClick}>
        <TabsList activeIndex={activeIndex}>
          {navItems.map(({ href, text, path }, index) => (
            <TabsTrigger value={href} key={href} index={index}>
              <Link href={path} prefetch={path !== pathname}>
                {text}
              </Link>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </nav>
  );
};
