"use server";

// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { SplitsClient, SplitV2Client } from "@0xsplits/splits-sdk";
import { type Address } from "viem";
import { getPublicClient } from "../getPublicClient";
import { getChainIdForEnv } from "@/utils/chains";
import { getUsersById } from "./users";
import { extractAddresses } from "../splits";

// Constants
import {
  BASE_MAINNET_RPC_URL,
  BASE_SEPOLIA_RPC_URL,
  USDC_ADDRESS,
} from "@/constants/chains";
import { base, baseSepolia } from "viem/chains";
import { IS_PROD_ENV } from "@/constants/env";

// Types
import type { FormattedSplitRecipient } from "@/types/users";
import type { CreateSplitV2Config, Split } from "@0xsplits/splits-sdk/types";
import type { GetUserByIdQuery } from "@/gql/types/__generated__/hasura/graphql";

// TODO — abstract public client setup (+ use coinbase RPCs?)
const chain = IS_PROD_ENV ? base : baseSepolia;
const rpcUrl = `${IS_PROD_ENV ? BASE_MAINNET_RPC_URL : BASE_SEPOLIA_RPC_URL}/${
  process.env.ALCHEMY_ID
}`;
const publicClient = getPublicClient(chain, rpcUrl);
const chainId = getChainIdForEnv();
const dataClient = new SplitsClient({
  publicClient,
  chainId,
  apiConfig: {
    apiKey: process.env.SPLITS_API_KEY as string,
  },
}).dataClient;
const splitsClient = new SplitV2Client({
  chainId,
  publicClient,
  apiConfig: {
    apiKey: process.env.SPLITS_API_KEY as string,
  },
});

export const getSplitMetadata = async (splitAddress: Address) =>
  await dataClient?.getSplitMetadata({ chainId, splitAddress });

export const determineSplitAddress = async (args: CreateSplitV2Config) => {
  try {
    const res = await splitsClient?.predictDeterministicAddress(args);
    return res.splitAddress as Address;
  } catch (error) {
    setContext("determineSplitAddress() args", { ...args });
    captureException(error);
    throw error;
  }
};

export const fetchSplitUsers = async (
  split: Split | undefined,
  creator: GetUserByIdQuery["users_by_pk"],
) => {
  if (!split) return null;

  const addresses = extractAddresses(split.recipients);
  const users = await getUsersById(addresses);

  // format addresses without catalog profiles as user objects
  const formattedRecipients = split.recipients.map(
    ({ recipient, percentAllocation }) => {
      const recipientId = recipient.address.toLowerCase();
      const user =
        users?.find(({ id }) => id === recipientId) ||
        (creator?.id === recipientId ? creator : null);
      const formattedRecipient = user
        ? { ...user, percentAllocation }
        : {
            id: recipient.address,
            percentAllocation,
            name: null,
            handle: null,
            picture_uri: null,
          };
      return formattedRecipient as FormattedSplitRecipient;
    },
  );

  return formattedRecipients;
};

export const fetchSplitsUserReceivingFrom = async (address: Address) => {
  try {
    const splits = await dataClient?.getRelatedSplits({
      chainId,
      address,
    });

    const splitsInfo = [];

    // Maps split addresses to the percentage of the split a user is receiving
    for (const split of splits?.receivingFrom || []) {
      const userPercentage =
        split.recipients.find(
          ({ recipient }) =>
            recipient.address.toLowerCase() === address.toLowerCase(),
        )?.percentAllocation ?? 0;

      splitsInfo.push({
        splitAddress: split.address,
        userPercentage,
      });
    }
    return splitsInfo;
  } catch (error) {
    console.error("error fetching related splits", error);
    setContext("fetchSplitsUser() address", { address });
    captureException(error);
    return [];
  }
};

const fetchSplitEarnings = async (splitAddress: Address) => {
  const splits = await dataClient?.getSplitEarnings({ chainId, splitAddress });
  return splits;
};

const BATCH_SIZE = 4;

export const fetchTotalBalances = async (
  validatedSplitsInfo: { address: Address; percentage: number }[],
): Promise<{
  totalAvailableBalance: number;
  totalHistoricalEarnings: number;
  addressesWithBalance: Address[];
}> => {
  const userAvailableBalances: number[] = [];
  const addressesWithBalance: Address[] = [];
  const userDistributedEarnings: number[] = [];

  for (let i = 0; i < validatedSplitsInfo.length; i += BATCH_SIZE) {
    const batchSplits = validatedSplitsInfo.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.all(
      batchSplits.map(async ({ address: splitAddress, percentage }) => {
        try {
          const splitEarnings = await fetchSplitEarnings(splitAddress);

          const tokenBalance = splitEarnings?.activeBalances?.[USDC_ADDRESS];
          const distributedEarnings =
            splitEarnings?.distributed?.[USDC_ADDRESS];

          const distributedAmount = distributedEarnings
            ? Number(distributedEarnings.formattedAmount) * (percentage / 100)
            : 0;

          const userAvailableBalance = tokenBalance
            ? Number(tokenBalance.formattedAmount) * (percentage / 100)
            : 0;

          return {
            distributedAmount,
            userAvailableBalance,
            splitAddress,
          };
        } catch (e) {
          // TODO - display error to user
          console.error("Error fetching total balance from splits", e);
          setContext("fetchTotalBalance() validatedSplitsInfo", {
            validatedSplitsInfo,
          });
          captureException(e);
          return {
            distributedAmount: 0,
            userAvailableBalance: 0,
            splitAddress,
          };
        }
      }),
    );

    for (const {
      distributedAmount,
      userAvailableBalance,
      splitAddress,
    } of batchResults) {
      userDistributedEarnings.push(distributedAmount);
      userAvailableBalances.push(userAvailableBalance);

      if (userAvailableBalance > 0) addressesWithBalance.push(splitAddress);
    }
  }

  const totalAvailableBalance = userAvailableBalances.reduce(
    (acc, curr) => acc + curr,
    0,
  );

  const totalDistributedEarnings = userDistributedEarnings.reduce(
    (acc, curr) => acc + curr,
    0,
  );

  const totalHistoricalEarnings =
    totalAvailableBalance + totalDistributedEarnings;

  return {
    totalAvailableBalance,
    totalHistoricalEarnings,
    addressesWithBalance,
  };
};
