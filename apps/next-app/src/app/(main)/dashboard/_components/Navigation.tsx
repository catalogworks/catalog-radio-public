"use client";

// Components
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";

// Hooks
import { useCallback, useMemo } from "react";

export enum DASHBOARD_TABS {
  ACTIVITY = "activity",
  PRIVATE = "private",
  ARCHIVED = "archived",
}

type NavigationProps = {
  showPrivateTab: boolean;
  showArchivedTab: boolean;
  tab: DASHBOARD_TABS;
  setTab: (tab: DASHBOARD_TABS) => void;
};

export const Navigation = ({
  showPrivateTab,
  showArchivedTab,
  tab,
  setTab,
}: NavigationProps) => {
  const { ACTIVITY, PRIVATE, ARCHIVED } = DASHBOARD_TABS;

  const navItems = useMemo(() => {
    const items = [{ value: ACTIVITY, label: "Activity" }];
    if (showPrivateTab) {
      items.push({ value: PRIVATE, label: "Private" });
    }
    if (showArchivedTab) {
      items.push({ value: ARCHIVED, label: "Archived" });
    }
    return items;
  }, [ACTIVITY, PRIVATE, ARCHIVED, showPrivateTab, showArchivedTab]);

  const handleTabChange = useCallback(
    (newTab: DASHBOARD_TABS) => setTab(newTab),
    [setTab],
  );

  const activeIndex = navItems.findIndex(({ value }) => value === tab);

  return (
    <nav className="relative mt-8 border-b border-border">
      <Tabs
        defaultValue={tab}
        value={tab}
        onValueChange={handleTabChange as (value: string) => void}
      >
        <TabsList activeIndex={activeIndex}>
          {navItems.map(({ value, label }, index) => (
            <TabsTrigger value={value} key={value} index={index}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </nav>
  );
};
