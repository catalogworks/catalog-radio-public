// Components
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTrigger,
  DrawerFooter,
  DrawerTitle,
} from "@/components/ui/Drawer";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Separator } from "@/components/ui/Separator";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { UserMenuLinkItem } from "@/components/Header/UserMenu/Drawer/UserMenuLinkItem";
import { UserInfo } from "@/components/Header/UserMenu/UserInfo";
import { IconLink } from "@/components/Header/UserMenu/IconLink";
import { Logout } from "@/components/icons/menu/Logout";
import { FooterLinkItem } from "../FooterLinkItem";
import { EnsAvatar } from "../EnsAvatar";
import { cn } from "@/utils/tailwind";

// Hooks
import { usePrivyLogin } from "@/hooks/usePrivyLogin";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useUser } from "@/store/UserContext";
import { useState } from "react";

// Constants
import { ABOUT_LINKS } from "@/constants/links";
const { BLOG, FEEDBACK, HELP, INSTAGRAM, X, PRIVACY, TERMS } = ABOUT_LINKS;

export const UserMobileMenu = () => {
  const [open, setOpen] = useState(false);
  const { authenticated, logout } = usePrivyLogin();
  const { session } = useUser();
  const { isC2Artist, isLabel, isAdmin, isCurator } = session ?? {};

  const isMobile = !useMediaQuery();

  const showDashboard = authenticated && (isC2Artist || isLabel);

  const closeDrawer = () => setOpen(false);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button
          variant="none"
          className={cn(
            "flex w-min h-min flex-column justify-center items-center p-0 hover:bg-[var(--palette-secondary-hover)] active:bg-[var(--palette-secondary-active)] rounded hover:scale-101 active:scale-99 group transition cursor-pointer select-none",
            isMobile &&
              "active:bg-[var(--palette-secondary-active)] hover:bg-transparent",
          )}
        >
          <EnsAvatar size="xs" />
        </Button>
      </DrawerTrigger>
      <DrawerContent aria-describedby={undefined} className="gap-y-0 px-0">
        <DrawerHeader className="px-0 pb-0 pt-3" onClick={closeDrawer}>
          <VisuallyHidden>
            <DrawerTitle>User menu</DrawerTitle>
          </VisuallyHidden>
          <UserInfo />
        </DrawerHeader>
        {showDashboard && (
          <UserMenuLinkItem
            text="Dashboard"
            href="/dashboard"
            onClick={closeDrawer}
          />
        )}
        <UserMenuLinkItem
          text="Settings"
          href="/settings/profile"
          onClick={closeDrawer}
        />
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: <explanation> */}
        <div
          className="flex h-min w-full items-center justify-start gap-2 rounded-none p-3"
          onClick={logout}
        >
          <Logout size={16} color="var(--palette-muted-foreground)" />
          <Text variant="textTinyEmphasis" className="text-sm font-medium">
            Logout
          </Text>
        </div>
        <Separator className="my-0" />
        {(isAdmin || isCurator) && (
          <>
            <UserMenuLinkItem
              href="/admin/invite"
              text="Invite"
              onClick={closeDrawer}
            />
            <UserMenuLinkItem
              href="/admin/dashboard"
              text="Feature"
              onClick={closeDrawer}
            />
          </>
        )}
        <UserMenuLinkItem
          text="Help"
          href={HELP.link}
          external
          onClick={closeDrawer}
        />
        <UserMenuLinkItem
          text="Feedback"
          href={FEEDBACK.link}
          external
          onClick={closeDrawer}
        />
        <Separator className="my-0" />
        <DrawerFooter className="flex flex-row justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <FooterLinkItem href="/about" text="About" onClick={closeDrawer} />
            <FooterLinkItem
              href={TERMS.link}
              text={TERMS.text}
              external
              onClick={closeDrawer}
            />
            <FooterLinkItem
              href={PRIVACY.link}
              text={PRIVACY.text}
              external
              onClick={closeDrawer}
            />
          </div>
          <div className="flex items-center gap-2">
            <IconLink href={X.link} type={X.text} />
            <IconLink href={INSTAGRAM.link} type={INSTAGRAM.text} />
            <IconLink href={BLOG.link} type={BLOG.text} />
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};
