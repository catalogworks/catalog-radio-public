// Components
import { Button } from "../ui/Button";
import { Text } from "../ui/Typography";
import { Check } from "../icons/misc/Check";

// Hooks
import { useUser } from "@/store/UserContext";
import { useState, useCallback } from "react";

// Types
import type { Address } from "viem";

// Utils
import { emailSubscribeToUser } from "@/actions/emailSubscription";
import { toast } from "sonner";

export const FollowToast = ({
  isSubscribed,
  name,
  isFollowing,
  toastId,
  subscriptionUserId,
}: {
  isSubscribed: boolean;
  isFollowing: boolean;
  subscriptionUserId: Address;
  name: string;
  toastId: string | number;
}) => {
  const [joined, setJoined] = useState<boolean>(false);
  const { userId, jwt } = useUser();

  const handleJoin = useCallback(() => {
    setJoined(true);
    if (userId) {
      emailSubscribeToUser(userId, subscriptionUserId, jwt);
    }
    setTimeout(() => toast.dismiss(toastId), 2000);
  }, [userId, jwt, toastId]);

  return (
    <div className="flex w-100 gap-2 px-4">
      <Check title="Followed user" color="var(--success)" className="my-auto" />
      <Text
        variant="textSmall"
        as="div"
        className="my-auto max-w-[300px] truncate"
      >
        You {isFollowing ? "followed" : "unfollowed"} <strong>{name}</strong>
      </Text>
      {!isFollowing || isSubscribed ? (
        ""
      ) : !joined ? (
        <Button
          variant="outline"
          onClick={handleJoin}
          className="ml-auto"
          size="sm"
        >
          Join mailing list
        </Button>
      ) : (
        <Button
          variant="outlineSecondary"
          className="pointer-events-none ml-auto"
          size="sm"
        >
          Joined
        </Button>
      )}
    </div>
  );
};
