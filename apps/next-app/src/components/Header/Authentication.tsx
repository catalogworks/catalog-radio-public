"use client";

// Components
import { Skeleton } from "@/components/ui/Skeleton";
import { UserMobileMenu } from "./UserMenu/Drawer/UserMobileMenu";
import { NotificationsButton } from "./NotificationsButton";
import { UserMenu } from "./UserMenu/Dropdown/UserMenu";
import { LoginButton } from "./LoginButton";
import Link from "next/link";

// Hooks
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePrivyLogin } from "@/hooks/usePrivyLogin";
import { usePageName } from "@/hooks/usePageName";
import { useUser } from "@/store/UserContext";
import { useEffect, useMemo } from "react";
import { use7702Downgrade } from "@/hooks/use7702Downgrade";

// Utils
import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/utils/tailwind";

// Constants
import { SIGNUP_PAGE } from "@/constants/mixpanel";

export const Authentication = () => {
  const { userIsLoading, session, user } = useUser();
  const { login } = usePrivyLogin();
  const isMobile = !useMediaQuery();
  const page = usePageName();

  use7702Downgrade();

  const isSignupPage = page === SIGNUP_PAGE;
  const isCreator =
    (session?.isArtist && session?.isC2Artist) || session?.isLabel;

  const uploadButtonHref = useMemo(() => {
    // creators who have accepted TOS always go to upload
    if (isCreator && user?.accepted_tos) return "/upload";

    //  everyone else goes to onboard
    return "/onboard";
  }, [isCreator, user?.accepted_tos]);

  useEffect(() => {
    console.log(
      "%c"
        .concat(
          "\n",
          `
   .aMMMb  .aMMMb dMMMMMMP .aMMMb  dMP    .aMMMb  .aMMMMP
  dMP"VMP dMP"dMP   dMP   dMP"dMP dMP    dMP"dMP dMP"
 dMP     dMMMMMP   dMP   dMMMMMP dMP    dMP dMP dMP MMP'
dMP.aMP dMP dMP   dMP   dMP dMP dMP    dMP.aMP dMP.dMP
VMMMP" dMP dMP   dMP   dMP dMP dMMMMMP VMMMP"  VMMMP"
          `,
          "\n",
        )
        .concat("Catalog Records Inc.", "\n\n")
        .concat("website:        https://catalog.works", "\n")
        .concat("blog:           https://notes.catalog.works", "\n")
        .concat("FAQ:            https://faq.catalog.community", "\n")
        .concat("careers:        https://jobs.catalog.community", "\n")
        .concat("legacy site:    https://legacy.catalog.works", "\n"),
      (() => {
        const e = window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "#F7F8F8"
          : "#282A30";
        return "\n  font-family: monospace;\n  color: ".concat(e, ";\n  ");
      })(),
    );
  }, []);

  if (userIsLoading) return <Skeleton className="h-9 w-[60.77px] rounded-xl" />; // Log in button skeleton

  return (
    <div className="flex items-center justify-center">
      {!session && !isSignupPage && (
        <LoginButton onClick={login} size="sm" variant="brand" />
      )}
      {!isSignupPage && (
        <div className="flex items-center justify-center gap-4">
          {session && (
            <Link
              href={uploadButtonHref}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "hidden min-[730px]:inline-flex",
              )}
            >
              Upload +
            </Link>
          )}
          {session && <NotificationsButton />}
          {session && (isMobile ? <UserMobileMenu /> : <UserMenu />)}
        </div>
      )}
    </div>
  );
};
