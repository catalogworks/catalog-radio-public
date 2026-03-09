"use client";

// Components
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";

// Hooks
import { useRouter, useSelectedLayoutSegment } from "next/navigation";

// Constants
import { AdminDashboardTabs } from "@/constants/admin";
const { FEATURED, CATALOG_SELECTS } = AdminDashboardTabs;

const navItems = [FEATURED, CATALOG_SELECTS];

export const AdminDashboardNav = () => {
  const router = useRouter();
  const segment = useSelectedLayoutSegment();
  const activeTab = segment ?? FEATURED.href;
  const activeIndex = navItems.findIndex(({ href }) => href === activeTab);

  return (
    <nav className="border-b border-border">
      <Tabs
        value={activeTab}
        onValueChange={(value) => router.push(`/admin/dashboard/${value}`)}
      >
        <TabsList activeIndex={activeIndex}>
          {navItems.map(({ href, text }, index) => (
            <TabsTrigger key={href} value={href} index={index}>
              {text}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </nav>
  );
};
