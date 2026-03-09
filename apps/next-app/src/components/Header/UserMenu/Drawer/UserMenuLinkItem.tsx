// Components
import { Text } from "@/components/ui/Typography";
import Link from "next/link";
import { Dashboard } from "@/components/icons/menu/Dashboard";
import { AddPerson } from "@/components/icons/menu/AddPerson";
import { Settings } from "@/components/icons/menu/Settings";
import { Feature } from "@/components/icons/menu/Feature";
import { Logout } from "@/components/icons/menu/Logout";
import { Help } from "@/components/icons/menu/Help";
import { Feedback } from "@/components/icons/menu/Feedback";

export type UserMenuLinkType =
  | "Dashboard"
  | "Settings"
  | "Logout"
  | "Invite"
  | "Feature"
  | "Help"
  | "Feedback";

export const getIcon = (text: UserMenuLinkType, size = 16) => {
  switch (text) {
    case "Dashboard":
      return <Dashboard size={size} color="var(--palette-muted-foreground)" />;
    case "Settings":
      return <Settings size={size} color="var(--palette-muted-foreground)" />;
    case "Logout":
      return <Logout size={size} color="var(--palette-muted-foreground)" />;
    case "Invite":
      return (
        <AddPerson
          size={size}
          title="Invite"
          color="var(--palette-muted-foreground)"
        />
      );
    case "Feature":
      return <Feature size={size} color="var(--palette-muted-foreground)" />;
    case "Help":
      return <Help size={size} color="var(--palette-muted-foreground)" />;
    case "Feedback":
      return <Feedback size={size} color="var(--palette-muted-foreground)" />;
  }
};

export const UserMenuLinkItem = ({
  href,
  text,
  external = false,
  onClick,
}: {
  href: string;
  text: UserMenuLinkType;
  external?: boolean;
  onClick?: () => void;
}) => (
  <Link
    href={href}
    draggable="false"
    target={external ? "_blank" : undefined}
    className="flex h-min w-full items-center justify-start gap-2 rounded-none p-3"
    onClick={onClick}
  >
    {getIcon(text)}
    <Text variant="textTinyEmphasis" className="text-sm font-medium">
      {text}
    </Text>
  </Link>
);
