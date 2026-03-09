"use client";

// Components
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";

// Hooks
import { useSelectedLayoutSegment } from "next/navigation";
import { useRouter } from "next/navigation";

const SETTINGS_TABS = ["Profile", "Account", "Rewards"] as const;
type SettingsTab = (typeof SETTINGS_TABS)[number];
type SettingsValue = Lowercase<SettingsTab>;

type SettingsNavItem = {
  name: SettingsTab;
  value: SettingsValue;
};

const navItems: readonly SettingsNavItem[] = SETTINGS_TABS.map((tab) => ({
  name: tab,
  value: tab.toLowerCase() as SettingsValue,
}));

type SettingsTabProps = {
  name: SettingsTab;
  value: SettingsValue;
  index: number;
};

const SettingsTab = ({ name, value, index }: SettingsTabProps) => (
  <TabsTrigger key={value} value={value} index={index}>
    {name}
  </TabsTrigger>
);

export const SettingsNav = () => {
  const router = useRouter();
  const segment = useSelectedLayoutSegment();
  const activeTab = (segment ?? navItems[0].value) as SettingsValue;
  const activeIndex = navItems.findIndex(({ value }) => value === activeTab);

  return (
    <nav className="w-full border-b border-border">
      <Tabs
        value={activeTab}
        onValueChange={(value) => router.push(`/settings/${value}`)}
      >
        <TabsList activeIndex={activeIndex}>
          {navItems.map(({ name, value }, index) => (
            <SettingsTab key={value} name={name} value={value} index={index} />
          ))}
        </TabsList>
      </Tabs>
    </nav>
  );
};
