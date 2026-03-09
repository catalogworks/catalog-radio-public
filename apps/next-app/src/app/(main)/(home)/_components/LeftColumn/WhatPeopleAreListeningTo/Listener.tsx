// Components
import { textVariants } from "@/components/ui/Typography";
import { Avatar } from "@/components/Avatar/Avatar";
import Link from "next/link";

// Utils
import { getDisplayName } from "@/utils/strings";
import { cn } from "@/utils/tailwind";

// Types
import type { WhatPeopleAreListeningToListener } from "@/types/selectors";
import type { EventUser } from "@/types/users";

type ListenerProps = {
  listener: WhatPeopleAreListeningToListener | null | undefined;
  trackProfileClick: (user: EventUser) => void;
};

export const Listener = ({ listener, trackProfileClick }: ListenerProps) => {
  if (!listener) return null;

  return (
    <div className="flex items-center gap-1">
      <Link
        href={`/${listener.handle}`}
        onClick={() => trackProfileClick(listener)}
        passHref
      >
        <Avatar
          userId={listener.id}
          username={listener.name ?? listener.handle}
          src={listener.picture_uri}
          size="xxs"
        />
      </Link>
      <Link
        href={`/${listener.handle}`}
        onClick={() => trackProfileClick(listener)}
        className={cn(
          textVariants({ variant: "caption" }),
          "hover:underline w-fit max-w-full truncate",
        )}
      >
        @{getDisplayName(listener.handle)}
      </Link>
    </div>
  );
};
