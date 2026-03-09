"use server";
import "server-only";

// Utils
import { captureException, setContext } from "@sentry/nextjs";
import { getServerSession } from "@/utils/api/session";
import { makeGqlRequest } from "@/utils/requests";

// Types
import {
  EmailSubscribeToUserDocument,
  EmailUnsubscribeToUserDocument,
} from "@/gql/types/__generated__/hasura/graphql";
import type { UUID } from "@/types/misc";
import type { Address } from "viem";

export type EmailSubscriptionResponse = {
  success: boolean;
  isSubscribed: boolean;
  subscriptionId?: UUID;
  error?: string;
};

export const emailSubscribeToUser = async (
  subscriberId: Address,
  subscriptionUserId: Address,
  jwt: string,
): Promise<EmailSubscriptionResponse> => {
  try {
    const res = await makeGqlRequest({
      operation: EmailSubscribeToUserDocument,
      vars: {
        subscriberId,
        subscriptionId: subscriptionUserId,
      },
      jwt,
    });
    const emailSubscriptionId = res.data?.insert_email_subscriptions_one?.id;

    if (!emailSubscriptionId) {
      return {
        success: false,
        isSubscribed: false,
        error: "Failed to create email subscription",
      };
    }

    return {
      success: true,
      isSubscribed: true,
      subscriptionId: emailSubscriptionId,
    };
  } catch (error) {
    setContext("emailSubscribeToUser args", {
      subscriberId,
      subscriptionUserId,
    });
    captureException(error);
    console.error("Error subscribing to user", error);
    return {
      success: false,
      isSubscribed: false,
      error: "Failed to subscribe to user",
    };
  }
};

export const emailUnsubscribeToUser = async (
  emailSubscriptionId: UUID,
  jwt: string,
): Promise<EmailSubscriptionResponse> => {
  try {
    await makeGqlRequest({
      operation: EmailUnsubscribeToUserDocument,
      vars: { emailSubscriptionId },
      jwt,
    });

    return { success: true, isSubscribed: false };
  } catch (error) {
    setContext("emailUnsubscribeToUser args", { emailSubscriptionId });
    captureException(error);
    console.error("Error unsubscribing from user", error);
    return {
      success: false,
      isSubscribed: false,
      subscriptionId: emailSubscriptionId,
      error: "Failed to unsubscribe from user",
    };
  }
};

export const toggleEmailSubscription = async ({
  action,
  userId,
  emailSubscriptionId,
}: {
  action: "subscribe" | "unsubscribe";
  userId: Address;
  emailSubscriptionId?: UUID;
}): Promise<EmailSubscriptionResponse> => {
  const session = await getServerSession();
  if (!session?.address || !session.jwt) {
    return { success: false, isSubscribed: false, error: "Not authenticated" };
  }

  if (action === "unsubscribe" && emailSubscriptionId) {
    return await emailUnsubscribeToUser(emailSubscriptionId, session.jwt);
  }

  if (action === "subscribe") {
    return await emailSubscribeToUser(session.address, userId, session.jwt);
  }
  return { success: false, isSubscribed: false, error: "Invalid action" };
};
