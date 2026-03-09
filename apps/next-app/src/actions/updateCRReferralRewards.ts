"use server";

// Utils
import { getChainIdForEnv } from "@/utils/chains";
import { generateUUID } from "@/utils/id";
import { makeGqlRequest } from "@/utils/requests";
import { captureException, setContext } from "@sentry/nextjs";

// Types
import type { Address } from "viem";

// Constants
import {
  GetCrContractByUserIdDocument,
  UpdateUserLazyReferralRewardsEnabledDocument,
  UpdateUserOnboardedToReferralRewardsDocument,
} from "@/gql/types/__generated__/hasura/graphql";

const REST_API_URL = process.env.REST_API_URL;

export const updateCRReferralRewards = async (
  userId: Address,
  enabled: boolean,
  jwt: string,
  config?: {
    setIsOnboardedToReferralRewards: boolean;
  },
) => {
  try {
    // first check if crc exists
    const queryRes = await makeGqlRequest({
      operation: GetCrContractByUserIdDocument,
      vars: { userId, chainId: getChainIdForEnv() },
    });

    const crc = queryRes.data?.cr_contracts[0]?.contract_address;

    let ok = true;
    if (!crc) {
      // no crc so mutate `lazy_referral_rewards_enabled`
      await makeGqlRequest({
        operation: UpdateUserLazyReferralRewardsEnabledDocument,
        vars: { userId, enabled },
        jwt,
      });
    } else {
      // otherwise send to rest-api to call on-chain
      const payload = {
        enabled,
        userId,
        uuid: generateUUID(),
        chainId: getChainIdForEnv(),
      };

      const response = await fetch(
        `${REST_API_URL}/api/v2/updateCRReferralReward`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwt}`,
          },
          body: JSON.stringify(payload),
        },
      );
      ok = response.ok;
    }

    if (config?.setIsOnboardedToReferralRewards) {
      await makeGqlRequest({
        operation: UpdateUserOnboardedToReferralRewardsDocument,
        vars: { userId, onboarded: true },
        jwt,
      });
    }

    return {
      success: ok,
    };
  } catch (e) {
    console.log("error", e);
    setContext("updateCReferralRewards", {
      userId,
      enabled,
    });
    captureException(e);
    return {
      success: false,
    };
  }
};
