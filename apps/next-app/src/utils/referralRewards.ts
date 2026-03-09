// Types
import type { HasReferralCode } from "@/types/referralRewards";

// Constants
import { FeedItemType, type FeedItem as FeedEvent } from "@/types/feed";
import { GetReferralCodeForUserDocument } from "@/gql/types/__generated__/hasura/graphql";
import { GetUserByReferralCodeDocument } from "@/gql/types/__generated__/hasura/graphql";
import { captureException, setContext } from "@sentry/nextjs";
import { CATALOG_URL } from "@/constants/links";

// Utils
import { makeGqlRequest } from "./requests";

// Types
import type { Address } from "viem";

/**
 * Add (or replace) ?ref=<code> on a URL string.
 * • Absolute input  → absolute output
 * • Relative input  → relative output
 * Uses CATALOG_URL as the base origin for all relative links, so it works
 * identically in the browser and during SSR.
 */
export const appendReferralCode = (base: string, code: string) => {
  const isAbsolute = /^([a-z][a-z\d+\-.]*:)?\/\//i.test(base);

  // Always resolve against the catalog’s origin
  const url = new URL(base, CATALOG_URL);
  url.searchParams.set("ref", code);

  return isAbsolute
    ? url.toString() // keep full origin for absolutes
    : url.pathname + url.search + url.hash; // strip origin for relatives
};

export const constructFeedReferralLink = (link: string, item?: FeedEvent) => {
  if (!item || item.type !== FeedItemType.Purchase) return link;

  const { referral_code } = item.user;
  return referral_code ? appendReferralCode(link, referral_code) : link;
};

export const constructReferralLink = (link: string, user?: HasReferralCode) => {
  if (!user?.referral_code) return link;
  return appendReferralCode(link, user.referral_code);
};

export const getUserByReferralCode = async (referralCode: string) => {
  try {
    const res = await makeGqlRequest({
      operation: GetUserByReferralCodeDocument,
      vars: { referralCode },
    });
    const userId = res.data?.catalog_users[0]?.id as Address;
    if (!userId) {
      return {
        success: false,
      };
    }
    return {
      success: true,
      userId,
    };
  } catch (error) {
    setContext("getUserByReferralCode", { referralCode });
    captureException(error);
    console.error("Error fetching user by referral code", error);
    return { success: false };
  }
};

export const getReferralCodeForUser = async (userId: Address) => {
  try {
    const res = await makeGqlRequest({
      operation: GetReferralCodeForUserDocument,
      vars: { userId },
    });
    const referralCode = res.data?.users_by_pk?.referral_code;
    if (!referralCode) {
      return {
        success: false,
      };
    }
    return {
      success: true,
      referralCode,
    };
  } catch (error) {
    setContext("getReferralCodeForUser", { userId });
    captureException(error);
    console.error("Error fetching referral code by user", error);
    return { success: false };
  }
};
