"use server";
import "server-only";

// Utils
import { generateBasicHandle } from "@/utils/user";
import { PrivyClient } from "@privy-io/server-auth";
import { makeGqlRequest } from "@/utils/requests";
import { captureException } from "@sentry/nextjs";
import { getServerSession } from "@/utils/api/session";

// Constants
import { IS_PROD_ENV } from "@/constants/env";

// GraphQL
import { CreateUserDocument } from "@/gql/types/__generated__/hasura/graphql";

// Types
import type { WalletWithMetadata } from "@privy-io/server-auth";

type CsvData = { name: string; email: string };

type CreatorAccountResult = {
  email: string;
  name: string;
  handle: string;
  ethAddress: string;
};

type FailedAccountResult = {
  email: string;
  name: string;
  error: string;
};

const CATALOG_WALLET = "0xc236541380fc0c2c05c2f2c6c52a21ed57c37952"; // @catalog wallet address

export const generateCreatorAccounts = async (csvData: CsvData[]) => {
  // Auth check - only admins and curators can generate creator accounts
  const session = await getServerSession();
  if (!session?.isAdmin && !session?.isCurator) {
    return { success: false, error: "Unauthorized" };
  }

  const privyAppId = process.env.PRIVY_APP_ID;
  const privyAppSecret = process.env.PRIVY_APP_SECRET;
  const adminSecret = process.env.CATALOG_PROD_HASURA_ADMIN_SECRET;

  if (!privyAppId || !privyAppSecret || !adminSecret) {
    return { success: false, error: "Missing required environment variables" };
  }

  // Validate input data
  const invalidEntries = csvData.filter(
    (entry) => !entry.email.includes("@") || entry.name.length < 2,
  );
  if (invalidEntries.length > 0) {
    return {
      success: false,
      error: "Invalid entries found",
      data: {
        invalidEntries: invalidEntries.map((entry) => ({
          email: entry.email,
          name: entry.name,
        })),
      },
    };
  }

  const privy = new PrivyClient(privyAppId, privyAppSecret);
  try {
    const results = await Promise.allSettled(
      csvData.map(async (creator): Promise<CreatorAccountResult> => {
        try {
          // Create Privy user with ETH wallet
          const privyUser = await privy.importUser({
            linkedAccounts: [{ type: "email", address: creator.email }],
            createEthereumWallet: true,
          });

          // Find the ETH wallet address from linked accounts
          const ethWallet = privyUser.linkedAccounts.find(
            (account): account is WalletWithMetadata =>
              account.type === "wallet" &&
              "chainType" in account &&
              account.chainType === "ethereum",
          );

          if (!ethWallet?.address) {
            throw new Error(`No ETH wallet generated for ${creator.email}`);
          }

          // Generate handle from name
          const handle = generateBasicHandle(creator.name);
          //   const handle = generateUniqueHandleWithRandomSuffix(creator.name);

          // Create user in database using GraphQL mutation
          // TODO — re-attempt user creation with appended handle if it fails
          const { data, errors } = await makeGqlRequest({
            operation: CreateUserDocument,
            vars: {
              user: {
                id: ethWallet.address.toLowerCase(),
                name: creator.name,
                handle,
                email: creator.email,
                isArtist: true,
                is_c2_artist: true,
                is_dev: !IS_PROD_ENV,
                // is_dev: false,
                invited_by: CATALOG_WALLET,
                picture_uri: "",
                is_onboarded: false,
              },
            },
            adminSecret,
          });

          if (errors?.length) {
            // Log detailed error to Sentry
            captureException(new Error(errors[0].message), {
              extra: {
                email: creator.email,
                handle,
                ethAddress: ethWallet.address,
                graphqlErrors: errors,
              },
            });
            throw new Error(
              `Failed to create user ${creator.email}: ${errors[0].message}`,
            );
          }

          if (!data?.insert_users_one) {
            throw new Error(`No user data returned for ${creator.email}`);
          }

          return {
            email: creator.email,
            name: creator.name,
            handle,
            ethAddress: ethWallet.address,
          };
        } catch (error) {
          // Capture individual creator errors
          captureException(error, {
            extra: {
              creator,
              error: error instanceof Error ? error.message : "Unknown error",
            },
          });
          throw {
            email: creator.email,
            name: creator.name,
            error:
              error instanceof Error ? error.message : "Unknown error occurred",
          };
        }
      }),
    );

    // Process results
    const successfulUsers = results
      .filter(
        (r): r is PromiseFulfilledResult<CreatorAccountResult> =>
          r.status === "fulfilled",
      )
      .map((r) => r.value);

    const failedUsers = results
      .filter((r): r is PromiseRejectedResult => r.status === "rejected")
      .map((r) => r.reason as FailedAccountResult);

    // Log overall results to Sentry if there are any failures
    if (failedUsers.length > 0) {
      captureException("Some creator accounts failed to generate", {
        extra: {
          total: csvData.length,
          successful: successfulUsers.length,
          failed: failedUsers.length,
          failedUsers,
        },
      });
    }

    return {
      success: true,
      data: {
        total: csvData.length,
        successful: successfulUsers.length,
        failed: failedUsers.length,
        successfulUsers,
        failedUsers,
      },
    };
  } catch (error) {
    console.error("Error generating creator accounts:", error);
    captureException(error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
};
