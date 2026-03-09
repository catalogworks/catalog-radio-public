// Components
import { Avatar } from "./Avatar";

// Utils
import { cn } from "@/utils/tailwind";

// Types
import { avatarPxSizes, type AvatarSize } from "@/constants/ui";
import type { Users } from "@/gql/types/__generated__/hasura/graphql";

interface StackedAvatarsProps {
  users: Pick<Users, "id" | "name" | "picture_uri">[];
  limit?: number;
  size?: AvatarSize;
  className?: string;
}

export function StackedAvatars({
  users,
  limit = 3,
  size = "sm",
  className,
}: StackedAvatarsProps) {
  const visibleUsers = users.slice(0, limit);

  return (
    <div className={cn("flex items-center", className)}>
      {visibleUsers.map((user, index) => (
        <Avatar
          key={user.id}
          userId={user.id}
          username={user.name}
          src={user.picture_uri}
          className={cn(
            avatarPxSizes[size],
            index > 0 && "-ml-6",
            `z-[${20 - index}]`, // higher z-index for earlier items
            "border-2 border-[var(--palette-background)]",
          )}
        />
      ))}
    </div>
  );
}
