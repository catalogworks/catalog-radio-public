"use client";

// Components
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/Card";
import Link from "next/link";
import { Avatar } from "@/components/Avatar/Avatar";
import { FollowButton } from "@/components/Buttons/FollowButton";

// Hooks
import { useState, useEffect } from "react";

// Utils
import { textVariants } from "@/components/ui/Typography";
import { trackClientEvent } from "@/utils/events/client";
import { cn } from "@/utils/tailwind";

// Constants
import {
  HOME_PAGE,
  LINK_CLICKED,
  RECENTLY_RELEASED,
} from "@/constants/mixpanel";

// Types
import type { RecentlyReleasedCreator } from "@/types/feed";
import type { Address } from "viem";

type CreatorCardProps = {
  creator: RecentlyReleasedCreator;
  userId?: Address | null;
  className?: string;
  onFollowToggled?: (id: Address, following: boolean) => void;
  isSubscribed: boolean;
};

export const CreatorCard = ({
  isSubscribed,
  creator,
  userId,
  className,
  onFollowToggled,
}: CreatorCardProps) => {
  const [followId, setFollowId] = useState(
    creator.followers.filter(({ id }) => !!id)?.[0]?.id,
  );

  useEffect(() => {
    setFollowId(creator.followers.filter(({ id }) => !!id)?.[0]?.id);
  }, [creator]);

  const trackProfileClick = () =>
    trackClientEvent(LINK_CLICKED, {
      type: "profile",
      path: `/${creator.handle}`,
      profile: creator,
      page: HOME_PAGE,
      location: RECENTLY_RELEASED,
    });

  return (
    <Card
      className={cn(
        "w-2/5 shrink-0 border-none bg-card sm:w-auto rounded-3xl",
        className,
      )}
    >
      <CardContent className="flex flex-col gap-3 p-4">
        <Link href={`/${creator.handle}`} onClick={trackProfileClick} passHref>
          <Avatar
            userId={creator.id}
            username={creator.name}
            src={creator.picture_uri}
            size="xl"
            className="aspect-square h-auto w-full"
          />
        </Link>
        <div className="flex flex-col items-center">
          <Link
            href={`/${creator.handle}`}
            onClick={trackProfileClick}
            passHref
            className="w-fit max-w-full"
          >
            <CardTitle
              className={cn(
                textVariants({ variant: "text" }),
                "truncate w-fit max-w-full hover:underline text-center",
              )}
            >
              {creator.name}
            </CardTitle>
          </Link>
          <Link
            href={`/${creator.handle}`}
            onClick={trackProfileClick}
            passHref
            className="w-fit max-w-full"
          >
            <CardDescription
              className={cn(
                textVariants({ variant: "textSmall" }),
                "text-muted-foreground w-fit max-w-full truncate text-center hover:underline",
              )}
            >
              @{creator.handle}
            </CardDescription>
          </Link>
        </div>
        {creator.id !== userId && (
          <FollowButton
            isSubscribed={isSubscribed}
            following={creator}
            followId={followId}
            location={RECENTLY_RELEASED}
            className="w-full"
            onFollowToggled={(id: Address, following: boolean) => {
              onFollowToggled?.(id, following);
            }}
          />
        )}
      </CardContent>
    </Card>
  );
};
