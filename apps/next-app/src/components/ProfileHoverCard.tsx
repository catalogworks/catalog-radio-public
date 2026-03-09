// Components
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./ui/HoverCard";
import { textVariants } from "@/components/ui/Typography";
import { FollowButton } from "./Buttons/FollowButton";
import { Avatar } from "@/components/Avatar/Avatar";
import Link from "next/link";

import { getServerSession } from "@/utils/api/session";

// Utils
import { getDisplayName } from "@/utils/strings";
import { cn } from "@/utils/tailwind";

// Types
import type { MixpanelLocation } from "@/constants/mixpanel";
import type { BasicUser } from "@/types/users";

interface ProfileHoverCardProps {
  profile: BasicUser;
  location: MixpanelLocation;
  children: React.ReactNode;
}

export const ProfileHoverCard = async ({
  profile,
  location,
  children,
}: ProfileHoverCardProps) => {
  const { id, name, handle, picture_uri, followers } = profile;
  const session = await getServerSession();

  return (
    <HoverCard>
      <HoverCardTrigger asChild>{children}</HoverCardTrigger>
      <HoverCardContent className="flex w-60 flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Link href={`/${handle ?? id}`}>
            <Avatar userId={id} username={name} src={picture_uri} size="md" />
          </Link>
          {session?.address !== id && (
            // hide follow button if user is viewing their own profile
            // TODO — handle addresses w/o catalog accounts
            // TODO - handle is subscribed (for now set to true so we don't show "join mailing list")
            <FollowButton
              isSubscribed={true}
              following={profile}
              followId={followers?.[0]?.id} // UUID of the follow relationship
              location={location}
            />
          )}
        </div>
        <div className="flex flex-col">
          <Link
            href={`/${handle ?? id}`}
            className={cn(
              textVariants({ variant: "textSmall" }),
              "truncate hover:underline w-fit max-w-full",
            )}
          >
            {getDisplayName(name ?? id)}
          </Link>
          {handle && (
            <Link
              href={`/${handle ?? id}`}
              className={cn(
                textVariants({ variant: "textSmall" }),
                "truncate text-[var(--palette-muted-foreground)] hover:underline w-fit max-w-full",
              )}
            >
              @{getDisplayName(handle)}
            </Link>
          )}
        </div>
      </HoverCardContent>
    </HoverCard>
  );
};
