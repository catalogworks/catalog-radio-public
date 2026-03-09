// Components
import { Text } from "@/components/ui/Typography";
import Link from "next/link";
import { EnsAvatar } from "@/components/Header/UserMenu/EnsAvatar";

// Hooks
import { useUser } from "@/store/UserContext";

export const UserInfo = () => {
  const { session, displayName } = useUser();
  return (
    <Link
      href={`/${session?.handle}`}
      className="flex w-full flex-col justify-center gap-2 px-3 pb-2 sm:space-y-1 sm:px-2 sm:pb-0"
    >
      <div className="flex items-center gap-2">
        <EnsAvatar size="ssm" />
        <div className="flex flex-col justify-center sm:gap-1">
          <Text
            variant="textSmall"
            className="max-w-30 select-none truncate text-left sm:leading-normal"
          >
            {displayName}
          </Text>
          <Text
            variant="textSmall"
            className="max-w-20 select-none truncate text-left font-medium text-[var(--palette-muted-foreground)] sm:leading-normal"
          >
            View profile
          </Text>
        </div>
      </div>
    </Link>
  );
};
