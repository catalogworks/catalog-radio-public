// Components
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";

// Constants
import { MIN_FOLLOWER_COUNT } from "@/hooks/useFollowingFeed";

// Types
import type { Address } from "viem";

type FollowUsersHeaderProps = {
  following: Address[];
  onContinue: () => void;
};

export const FollowUsersHeader = ({
  following,
  onContinue,
}: FollowUsersHeaderProps) => {
  const hasMinFollowers = following.length >= MIN_FOLLOWER_COUNT;

  return (
    <div className="flex flex-col items-start justify-start gap-4">
      <div className="flex flex-col gap-1">
        <div className="flex w-full justify-start gap-2 text-left">
          <Text className="text-xl sm:text-xl">
            Keep up with artists and labels
          </Text>
          <Text className="text-xl text-muted-foreground sm:text-xl">
            ({Math.min(MIN_FOLLOWER_COUNT, following.length)}/
            {MIN_FOLLOWER_COUNT})
          </Text>
        </div>
        <Text className="text-pretty text-left text-xl text-muted-foreground">
          Follow at least three accounts to start seeing activity
        </Text>
      </div>
      <Button
        onClick={onContinue}
        variant="outline"
        size="sm"
        disabled={!hasMinFollowers}
      >
        Continue
      </Button>
    </div>
  );
};
