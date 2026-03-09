"use client";

// Components
import { Button } from "@/components/ui/Button";
import { FollowToast } from "../Toasts/FollowToast";

// Hooks
import { useCallback, useState, useEffect, useRef } from "react";
import { usePrivyLogin } from "@/hooks/usePrivyLogin";
import { usePageName } from "@/hooks/usePageName";
import { usePathname } from "next/navigation";
import { useUser } from "@/store/UserContext";

// Utils
import { trackClientEvent } from "@/utils/events/client";
import { toggleFollow } from "@/actions/follow";
import { toast } from "sonner";
import { getQueryClient } from "@/utils/queryClient";

// Constants
import {
  FOLLOW_BUTTON_PRESSED,
  type MixpanelLocation,
} from "@/constants/mixpanel";

// Types
import type { UUID } from "@/types/misc";
import type { Address } from "viem";

type FollowButtonProps = {
  following: {
    id: Address;
    name: string;
    handle: string;
    isArtist?: boolean;
    isLabel?: boolean;
  };
  followId?: UUID;
  location: MixpanelLocation;
  className?: string;
  onFollowToggled?: (id: Address, following: boolean) => void;
  followText?: string;
  isSubscribed: boolean;
};

interface FollowOperation {
  followerId: Address;
  followingId: Address;
  path: string;
}

class FollowQueue {
  queue: FollowOperation[] = [];
  currentFollowId?: string;
  isProcessing = false;
  isFollowingOptimistic: boolean;
  aborted = false;

  constructor(initialFollowId?: string) {
    this.currentFollowId = initialFollowId;
    this.isFollowingOptimistic = !!initialFollowId;
  }

  enqueue(followOperation: FollowOperation): boolean {
    this.isFollowingOptimistic = !this.isFollowingOptimistic;
    this.queue.push(followOperation);
    this.processNext();
    return this.isFollowingOptimistic;
  }

  private async executeToggleFollow(operation: FollowOperation) {
    const isFollowing = !!this.currentFollowId;
    return await toggleFollow({
      action: isFollowing ? "unfollow" : "follow",
      userId: operation.followingId,
      followId: this.currentFollowId,
      path: operation.path,
    });
  }

  abort() {
    this.queue.length = 0;
    this.aborted = true;
  }

  private async processNext() {
    if (this.aborted || this.isProcessing || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;
    const operation = this.queue.shift()!;

    const result = await this.executeToggleFollow(operation);

    if (this.aborted) {
      return;
    }

    if (result.success) {
      this.currentFollowId = result.followId;
    } else {
      const action = this.isFollowingOptimistic ? "following" : "unfollowing";
      toast.error(`There was an error ${action} this user`);
      console.error("Error while executing follow toggle: ", result.error);
    }
    this.isProcessing = false;
    this.processNext();
  }
}

export const FollowButton = ({
  followText = "Follow",
  isSubscribed,
  following,
  followId,
  location,
  className,
  onFollowToggled,
}: FollowButtonProps) => {
  // notes: when props change due to user logging in, we should update the state
  // otherwise we should use the queue

  const queryClient = getQueryClient();
  const { userId, session, userIsLoading, jwt } = useUser();
  const { login } = usePrivyLogin();
  const page = usePageName();
  const path = usePathname();
  const queue = useRef<FollowQueue>(new FollowQueue(followId));
  const toggledAtleastOnce = useRef(false);

  const [isFollowing, setIsFollowing] = useState(
    queue.current.isFollowingOptimistic,
  );

  const detectedUserId = useRef<Address | null>(userId);

  useEffect(() => {
    return () => {
      if (detectedUserId.current && toggledAtleastOnce.current)
        queryClient.invalidateQueries({
          queryKey: ["recently-released-creators", detectedUserId.current],
        });
    };
  }, []);

  useEffect(() => {
    if (!userId && detectedUserId.current && toggledAtleastOnce.current) {
      setIsFollowing(false);
      queue.current.abort();
      queryClient.invalidateQueries({
        queryKey: ["recently-released-creators", detectedUserId.current],
      });
    }
    detectedUserId.current = userId;
  }, [userId]);

  useEffect(() => {
    queue.current.abort();
    queue.current = new FollowQueue(followId);
    setIsFollowing(!!followId);
  }, [followId]);

  const handleClick = useCallback(async () => {
    if (!userId || !session) return login(); // TODO — execute follow after login

    trackClientEvent(FOLLOW_BUTTON_PRESSED, {
      action: isFollowing ? "unfollow" : "follow",
      follower: {
        id: userId,
        name: session?.name,
        handle: session?.handle,
        is_c2_artist: session?.isC2Artist,
        is_label: session?.isLabel,
      },
      following,
      page,
      location,
    });

    const optimisticIsFollowing = queue.current.enqueue({
      followerId: userId,
      followingId: following.id,
      path,
    });

    // TODO — use default toast ?
    toast.custom(
      (id: string | number) => (
        <FollowToast
          isSubscribed={isSubscribed}
          isFollowing={optimisticIsFollowing}
          subscriptionUserId={following.id}
          name={following.name}
          toastId={id}
        />
      ),
      {
        duration: 7000, // 7 seconds
        classNames: {
          toast:
            "group-[.toaster]:border group toast group-[.toaster]:gap-3 group-[.toaster]:bg-[var(--palette-background)] group-[.toaster]:text-primary group-[.toaster]:border-[var(--palette-border)] group-[.toaster]:shadow-lg group-[.toaster]:py-6 group-[.toaster]:rounded-xl",
        },
      },
    );

    setIsFollowing(optimisticIsFollowing);
    toggledAtleastOnce.current = true;
    onFollowToggled?.(following.id, optimisticIsFollowing);
  }, [
    isSubscribed,
    userId,
    session,
    userIsLoading,
    following,
    page,
    location,
    path,
    login,
    jwt,
    onFollowToggled,
    followId,
    isFollowing,
    setIsFollowing,
    onFollowToggled,
  ]);

  return (
    <Button
      onClick={handleClick}
      variant={isFollowing ? "outlineSecondary" : "outline"}
      size="sm"
      className={className}
    >
      {isFollowing ? "Following" : followText}
    </Button>
  );
};
