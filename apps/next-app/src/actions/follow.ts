"use server";
import "server-only";

// Utils
import { captureException, setContext } from "@sentry/nextjs";
import { getServerSession } from "@/utils/api/session";
import { makeGqlRequest } from "@/utils/requests";
import { revalidatePath } from "next/cache";

// Types
import {
  FollowUserDocument,
  UnfollowUserDocument,
} from "@/gql/types/__generated__/hasura/graphql";
import type { UUID } from "@/types/misc";
import type { Address } from "viem";

export type FollowResponse = {
  success: boolean;
  isFollowing: boolean;
  followId?: UUID;
  error?: string;
};

const followUser = async (
  followerId: Address,
  followingId: Address,
  jwt: string,
  path: string,
): Promise<FollowResponse> => {
  try {
    const res = await makeGqlRequest({
      operation: FollowUserDocument,
      vars: { followerId, followingId },
      jwt,
    });

    const followId = res.data?.insert_follows_one?.id;
    if (!followId) {
      return {
        success: false,
        isFollowing: false,
        error: "Failed to create follow relationship",
      };
    }

    revalidatePath(path);
    return { success: true, isFollowing: true, followId };
  } catch (error) {
    setContext("followUser args", { followerId, followingId });
    captureException(error);
    console.error("Error following user", error);
    return {
      success: false,
      isFollowing: false,
      error: "Failed to follow user",
    };
  }
};

const unfollowUser = async (
  followId: UUID,
  jwt: string,
  path: string,
): Promise<FollowResponse> => {
  try {
    await makeGqlRequest({
      operation: UnfollowUserDocument,
      vars: { followId },
      jwt,
    });

    revalidatePath(path);
    return { success: true, isFollowing: false };
  } catch (error) {
    setContext("unfollowUser args", { followId });
    captureException(error);
    console.error("Error unfollowing user", error);
    return {
      success: false,
      isFollowing: true,
      followId,
      error: "Failed to unfollow user",
    };
  }
};

export const toggleFollow = async ({
  action,
  userId,
  followId,
  path,
}: {
  action: "follow" | "unfollow";
  userId: Address;
  followId?: UUID;
  path: string;
}): Promise<FollowResponse> => {
  const session = await getServerSession();
  if (!session?.address || !session.jwt) {
    return { success: false, isFollowing: false, error: "Not authenticated" };
  }

  if (action === "unfollow" && followId) {
    return await unfollowUser(followId, session.jwt, path);
  }

  if (action === "follow") {
    return await followUser(session.address, userId, session.jwt, path);
  }

  return { success: false, isFollowing: false, error: "Invalid action" };
};
