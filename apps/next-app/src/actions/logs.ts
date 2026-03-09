"use server";
import "server-only";

// Constants
import { UpdateTokenIdForTrackDocument } from "@/gql/types/__generated__/hasura/graphql";
import { BASE_MAINNET_RPC_URL, BASE_SEPOLIA_RPC_URL } from "@/constants/chains";
import { base, baseSepolia } from "viem/chains";

// Utils
import {
  type Address,
  decodeEventLog,
  type Hash,
  type Log,
  parseAbiItem,
  type TransactionReceipt,
} from "viem";
import { setContext, captureException } from "@sentry/nextjs";
import { getPublicClient } from "@/utils/getPublicClient";
import { makeGqlRequest } from "@/utils/requests";
import { getChainIdForEnv } from "@/utils/chains";
import { getServerSession } from "@/utils/api/session";

// Types
import type { UUID } from "@/types/misc";

const getTransactionReceipt = async (
  txHash: Hash,
): Promise<TransactionReceipt> => {
  const isTestnet = getChainIdForEnv() === baseSepolia.id;
  const baseURL = isTestnet ? BASE_SEPOLIA_RPC_URL : BASE_MAINNET_RPC_URL;
  const chain = isTestnet ? baseSepolia : base;
  const endpoint = `${baseURL}/${process.env.ALCHEMY_ID}`;

  try {
    const client = getPublicClient(chain, endpoint);
    return await client.getTransactionReceipt({ hash: txHash });
  } catch (error) {
    console.error("Error fetching transaction receipt:", error);
    throw new Error(
      `Failed to fetch receipt: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
};

/**
 * Extract tokenId from the resulting log from a lzPurchaseTokenWithValue call
 * @param logs - logs from successful lzPurchaseTokenWithValue
 * @returns a promise containing the generated tokenId
 * */
const extractTokenIdFromLog = async (logs: Log[]): Promise<bigint> => {
  // note: we only make this async because we're inside a server action which promisifies everything
  for (const log of logs) {
    try {
      const eventAbi = parseAbiItem(
        "event MintConfigurationUpdated(address indexed releaseContract, uint256 indexed tokenId, (uint96,address) configuration)",
      );

      const { data, topics } = log;
      const decodedLog = decodeEventLog({ abi: [eventAbi], data, topics });

      return decodedLog.args.tokenId;
    } catch (error) {
      console.error("Error extracting tokenId from log:", log);
      console.error(error);
      setContext("log", { log });
      captureException(error);
    }
  }

  // none of the logs matched the MintConfigurationUpdated-- should never happen for lzPurchaseTokenWithValue calls
  console.error("None of the logs matched the MintaConfigurationUpdated event");
  throw new Error("Something went wrong, please try again later.");
};

/**
 * Extracts the tokenId from the transaction hash from a successful lzPurchaseTokenWithValue call
 * @param txHash - transaction has
 * @param trackId - trackId to store the nft_id for
 * @param crc - crc address to store with the nft_id
 * */
export const extractAndStoreLzPurchaseTokenId = async (
  txHash: Hash,
  trackId: UUID,
  crc: Address,
) => {
  // Auth check - user must be authenticated to update token data
  const session = await getServerSession();
  if (!session?.address) {
    throw new Error("Unauthorized");
  }

  // note: this function accepts a txHash instead of the logs directly because BigInts break serialization (which
  // is needed by server actions) and for security-concerns, since this an admin-based mutation

  // TODO - make periodic process to match squidward data with missing nft_ids
  // For context: if the user closes tab before this call can be successfully made, our data-model will be
  // in an inconsistent state.
  const receipt = await getTransactionReceipt(txHash);

  // Verify the caller is the one who made the transaction
  if (receipt.from.toLowerCase() !== session.address.toLowerCase()) {
    throw new Error("Unauthorized: transaction sender mismatch");
  }

  const tokenId = await extractTokenIdFromLog(receipt.logs);
  await makeGqlRequest({
    operation: UpdateTokenIdForTrackDocument,
    vars: {
      transactionHash: txHash,
      trackId,
      contractAddress: crc.toLowerCase(),
      tokenId: tokenId.toString(),
    },
    adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
  });
};
