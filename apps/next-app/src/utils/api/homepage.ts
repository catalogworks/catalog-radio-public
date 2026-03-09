"use server";
import "server-only";

// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { makeGqlRequest } from "../requests";
import { getPool } from "../db/pool";

// Constants
import { getChainIdForEnv } from "../chains";

// Types
import {
  GetRecentlySupportedRecordsDocument,
  GetUserHomepageCollectionDocument,
  GetWhatPeopleAreListeningToDocument,
  type GetUserHomepageCollectionQuery,
  type GetWhatPeopleAreListeningToQuery,
} from "@/gql/types/__generated__/hasura/graphql";
import type { Address } from "viem";

const chainId = getChainIdForEnv();

// TODO — handle redis purchases
export const getUserHomepageCollection = async (userId?: Address) => {
  if (!userId) return [];

  try {
    const res = await makeGqlRequest({
      operation: GetUserHomepageCollectionDocument,
      vars: { userId, chainId },
    });

    const results = res.data
      ?.users_by_pk as GetUserHomepageCollectionQuery["users_by_pk"];
    if (!results) return [];

    // TODO — ensure unique results

    // combine purchases and sort by timestamp
    const allPurchases = [
      ...results.owned_cr_tokens,
      ...results.owned_cr_albums,
      ...results.owned_cosign_tokens,
      // ...results.owned_tokens, // TODO - support 1/1s
    ]
      .sort((a, b) => {
        const dateA = new Date(a.purchased_at_timestamp).getTime();
        const dateB = new Date(b.purchased_at_timestamp).getTime();
        return dateB - dateA; // sort in descending order (most recent first)
      })
      .map((record) => {
        if ("cr_token" in record) return { track: record.cr_token?.track };
        if ("cr_album" in record && record.cr_album?.releases) {
          return { release: record.cr_album.releases.release };
        }
        if ("cosign_token" in record && record.cosign_token?.track) {
          return { track: record.cosign_token.track };
        }
        return undefined;
      })
      .filter((record) => !!record)
      .filter((record) => !!record.release || !!record.track);

    return allPurchases.slice(0, 5); // return the 5 most recent purchases
  } catch (error) {
    setContext("userId", { userId });
    captureException(error);
    console.error("Error fetching homepage collection", error);
    throw error;
  }
};

export const getRecentlySupportedRecords = async () => {
  try {
    const res = await makeGqlRequest({
      operation: GetRecentlySupportedRecordsDocument,
      vars: { chainId },
    });

    const results = res.data?.squidward_;
    if (!results) return [];

    // combine purchases and sort by timestamp
    const allPurchases = [
      ...results.cr_token_purchased,
      ...results.cr_album_purchased,
      ...results.cosign_token_purchased,
    ]
      // sort by most recent first
      .sort((a, b) => b.purchased_at_block_number - a.purchased_at_block_number)
      .map((purchase) => {
        const basePurchase = {
          id: purchase.id,
          recipient: purchase.recipient,
          purchased_at_block_number: purchase.purchased_at_block_number,
          recipient_user: purchase.recipient_user,
        };

        if (
          "cr_token" in purchase &&
          purchase.cr_token?.track &&
          !purchase.cr_token.track.private // hide private tracks
        ) {
          return {
            ...basePurchase,
            track: purchase.cr_token.track,
            release: undefined,
          };
        }
        if (
          "cr_album" in purchase &&
          purchase.cr_album?.release &&
          !purchase.cr_album.release.is_hidden_by_artist && // hide private releases
          !purchase.cr_album.release.is_hidden_by_catalog // hide releases hidden by us
        ) {
          return {
            ...basePurchase,
            track: undefined,
            release: purchase.cr_album.release,
          };
        }
        if (
          "cosign_token" in purchase &&
          purchase.cosign_token?.track &&
          !purchase.cosign_token.track.private // hide private tracks
        ) {
          return {
            ...basePurchase,
            recipient: purchase.recipient ?? purchase.buyer,
            track: purchase.cosign_token.track,
            release: undefined,
          };
        }
        return null;
      })
      .filter((purchase) => !!purchase);

    return allPurchases.slice(0, 6);
  } catch (error) {
    captureException(error);
    console.error("Error fetching recently supported records", error);
    throw error;
  }
};

export const getWhatPeopleAreListeningTo = async (): Promise<
  Array<{
    id: string;
    track?: never;
    release: GetWhatPeopleAreListeningToQuery["releases"][0];
    listener_user:
      | GetWhatPeopleAreListeningToQuery["catalog_users"][0]
      | null
      | undefined;
    listened_at: string;
  }>
> => {
  try {
    const pool = getPool();

    // Query PSL for recent track plays
    // Inner query: get the most recent play for each release
    // Outer query: order those by listened_at DESC
    // Oversample to account for filtering (hidden releases)
    const query = `
      SELECT release_id, listener_id, listened_at
      FROM (
        SELECT DISTINCT ON (release_id)
          release_id,
          listener_id,
          listened_at
        FROM track_plays
        WHERE release_id IS NOT NULL
          AND chain_id = $1
        ORDER BY release_id, listened_at DESC
      ) as recent_plays_per_release
      ORDER BY listened_at DESC
      LIMIT 20
    `;

    const result = await pool.query(query, [chainId]);

    if (result.rows.length === 0) return [];

    const releaseIds = result.rows.map((row) => row.release_id);
    // Filter out null listener_ids for the query (but keep the plays)
    // Dedupe listener IDs
    const listenerIds = Array.from(
      new Set(
        result.rows.map((row) => row.listener_id).filter((id) => id !== null),
      ),
    );

    // Fetch full entities from Hasura
    const res = await makeGqlRequest({
      operation: GetWhatPeopleAreListeningToDocument,
      vars: { releaseIds, listenerIds },
    });

    if (!res.data?.releases) return [];

    // Map releases with their listeners and filter
    const releasesWithListeners = result.rows
      .map((play) => {
        const release = res.data?.releases.find(
          (r) => r.id === play.release_id,
        );
        const listener = res.data?.catalog_users.find(
          (u) => u.id === play.listener_id,
        );

        if (!release) return null;

        // Hide releases that are hidden by artist or catalog
        if (release.is_hidden_by_artist || release.is_hidden_by_catalog)
          return null;

        return {
          id: `${play.release_id}-${play.listener_id}-${play.listened_at}`,
          track: undefined,
          release,
          listener_user: listener,
          listened_at: play.listened_at,
        };
      })
      .filter((item) => item !== null)
      .slice(0, 6); // Take first 6 after filtering

    return releasesWithListeners;
  } catch (error) {
    captureException(error);
    console.error("Error fetching what people are listening to", error);
    throw error;
  }
};
