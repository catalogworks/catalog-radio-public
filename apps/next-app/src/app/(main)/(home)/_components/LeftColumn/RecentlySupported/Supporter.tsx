// Components
import { textVariants } from "@/components/ui/Typography";
import { Avatar } from "@/components/Avatar/Avatar";
import Link from "next/link";

// Utils
import { getDisplayName } from "@/utils/strings";
import { cn } from "@/utils/tailwind";

// Types
import type { Supporter as SupporterType } from "@/types/selectors";
import type { EventUser } from "@/types/users";

type SupporterProps = {
  supporter: SupporterType;
  trackProfileClick: (user: EventUser) => void;
};

export const Supporter = ({ supporter, trackProfileClick }: SupporterProps) => (
  <div className="flex items-center gap-1">
    <Link
      href={`/${supporter.handle}`}
      onClick={() => trackProfileClick(supporter)}
      passHref
    >
      <Avatar
        userId={supporter.id}
        username={supporter.name}
        src={supporter.picture_uri}
        size="xxs"
      />
    </Link>
    <Link
      href={`/${supporter.handle}`}
      onClick={() => trackProfileClick(supporter)}
      className={cn(
        textVariants({ variant: "caption" }),
        "hover:underline w-fit max-w-full truncate",
      )}
    >
      @{getDisplayName(supporter.handle)}
    </Link>
  </div>
);
