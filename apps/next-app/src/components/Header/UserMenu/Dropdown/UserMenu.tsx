// Components
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import {
  DropdownFooterTextLink,
  DropdownFooterIconLink,
} from "./DropdownFooterItem";
import { Text } from "@/components/ui/Typography";
import Link from "next/link";
import { Logout } from "@/components/icons/menu/Logout";
import { EnsAvatar } from "../EnsAvatar";
import { UserInfo } from "../UserInfo";

// Hooks
import { usePrivyLogin } from "@/hooks/usePrivyLogin";
import { useUser } from "@/store/UserContext";
import { useRouter } from "next/navigation";
import { useState } from "react";

// Utils
import { getIcon, type UserMenuLinkType } from "../Drawer/UserMenuLinkItem";

// Constants
import { ABOUT_LINKS } from "@/constants/links";

const { BLOG, FEEDBACK, HELP, INSTAGRAM, PRIVACY, TERMS, X } = ABOUT_LINKS;

const DropdownMenuItemWithIconAndLink = ({
  href,
  text,
  external = false,
}: {
  href: string;
  text: UserMenuLinkType;
  external?: boolean;
}) => (
  <Link href={href} draggable="false" target={external ? "_blank" : undefined}>
    <DropdownMenuItem className="flex h-min w-auto items-center justify-start gap-2 rounded-lg px-2 py-3">
      {getIcon(text, 24)}
      <Text variant="textSmall" className="font-medium">
        {text}
      </Text>
    </DropdownMenuItem>
  </Link>
);

export const UserMenu = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { authenticated, logout } = usePrivyLogin();
  const { session } = useUser();
  const { isC2Artist, isLabel, isAdmin, isCurator, handle } = session ?? {};
  const showDashboard = authenticated && (isC2Artist || isLabel);

  const router = useRouter();

  const toggleMenu = () => setIsDropdownOpen(!isDropdownOpen);

  const closeAndNavigate = (e?: React.KeyboardEvent) => {
    if (e) e.preventDefault();
    toggleMenu();
    router.push(`/${handle}`);
  };

  return (
    <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
      <DropdownMenuTrigger onClick={toggleMenu} className="outline-none ring-0">
        <EnsAvatar size="xs" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="mr-4 mt-2 w-60 rounded-lg bg-[var(--palette-background)] px-1 py-1">
        <DropdownMenuItem
          className="h-max px-0"
          onKeyDown={(e) => e.key === "Enter" && closeAndNavigate(e)}
          onClick={() => closeAndNavigate()}
        >
          {handle && <UserInfo />}
        </DropdownMenuItem>
        {showDashboard && (
          <DropdownMenuItemWithIconAndLink href="/dashboard" text="Dashboard" />
        )}
        <DropdownMenuItemWithIconAndLink
          href="/settings/profile"
          text="Settings"
        />
        <DropdownMenuItem
          className="flex h-min w-auto items-center justify-start gap-2 rounded-lg px-2 py-3"
          onClick={logout}
        >
          <Logout color="var(--palette-muted-foreground)" />
          <Text variant="textSmall" className="font-medium">
            Logout
          </Text>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="my-1 bg-[var(--palette-border)]" />
        {(isAdmin || isCurator) && (
          <>
            <DropdownMenuItemWithIconAndLink
              href="/admin/invite"
              text="Invite"
            />
            <DropdownMenuItemWithIconAndLink
              href="/admin/dashboard"
              text="Feature"
            />
          </>
        )}
        <DropdownMenuItemWithIconAndLink
          href={HELP.link}
          text="Help"
          external
        />
        <DropdownMenuItemWithIconAndLink
          href={FEEDBACK.link}
          text="Feedback"
          external
        />
        <DropdownMenuSeparator className="my-1 bg-[var(--palette-border)]" />
        <div className="flex h-max items-center justify-between px-2 py-3 hover:bg-[var(--palette-transparent)] active:bg-[var(--palette-transparent)]">
          <div className="flex items-center gap-2">
            <DropdownFooterTextLink href="/about" text="About" />
            <DropdownFooterTextLink
              href={TERMS.link}
              text={TERMS.text}
              external
            />
            <DropdownFooterTextLink
              href={PRIVACY.link}
              text={PRIVACY.text}
              external
            />
          </div>
          <div className="flex items-center gap-2">
            <DropdownFooterIconLink href={X.link} type={X.text} />
            <DropdownFooterIconLink
              href={INSTAGRAM.link}
              type={INSTAGRAM.text}
            />
            <DropdownFooterIconLink href={BLOG.link} type={BLOG.text} />
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
