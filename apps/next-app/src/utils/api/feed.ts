"use server";

// Types
import type { Address } from "viem";
import type { FeedCursor, TopCreator } from "@/types/feed";

// Utils
import { previewRedis } from "@/constants/redis";
import { captureException, setContext } from "@sentry/nextjs";
import { GetTopCreatorsByVolumeDocument } from "@/gql/types/__generated__/hasura/graphql";
import { makeGqlRequest } from "../requests";

const RELEASE_CURSOR_KEY = "feed.releaseCursor";
const TOKEN_CURSOR_KEY = "feed.tokenCursor";
const ALBUM_CURSOR_KEY = "feed.albumCursor";

const DEFAULT_CURSOR = "2023-01-20";

const buildKey = (key: string, userId: Address) => `${key}.${userId}`;

/**
 * Fetches the last viewed timestamps of activity for each type of feed activity
 * */
export const getLastUsedCursorsForFeed = async (
  userId: Address,
): Promise<{
  results?: FeedCursor;
  success: boolean;
}> => {
  try {
    const [releaseCursor, albumCursor, tokenCursor] = await Promise.all([
      previewRedis.get(buildKey(RELEASE_CURSOR_KEY, userId)),
      previewRedis.get(buildKey(ALBUM_CURSOR_KEY, userId)),
      previewRedis.get(buildKey(TOKEN_CURSOR_KEY, userId)),
    ]);

    return {
      success: true,
      results: {
        releaseCursor: (releaseCursor || DEFAULT_CURSOR) as string,
        albumCursor: (albumCursor || DEFAULT_CURSOR) as string,
        tokenCursor: (tokenCursor || DEFAULT_CURSOR) as string,
      },
    };
  } catch (error) {
    captureException(error);
    setContext("getLastUsedCursorsForFeed", { userId });
    return {
      success: false,
    };
  }
};

/**
 * Stores the last viewed timestamps of activity for each type of feed activity
 * */
export const storeLastUsedCursorForFeed = async (
  userId: Address,
  cursors: Partial<FeedCursor>,
) => {
  try {
    if (cursors.releaseCursor)
      previewRedis.set(
        buildKey(RELEASE_CURSOR_KEY, userId),
        cursors.releaseCursor,
      );
    if (cursors.albumCursor)
      previewRedis.set(buildKey(ALBUM_CURSOR_KEY, userId), cursors.albumCursor);
    if (cursors.tokenCursor)
      previewRedis.set(buildKey(TOKEN_CURSOR_KEY, userId), cursors.tokenCursor);
  } catch (error) {
    captureException(error);
    setContext("storeLastUsedCursorsForFeed", { userId });
  }
};

export const getMostActiveCreators = async ({
  userId,
  limit,
  chainId,
  timePeriod,
}: { userId: Address; timePeriod: string; chainId: number; limit: number }) => {
  const res = await makeGqlRequest({
    operation: GetTopCreatorsByVolumeDocument,
    vars: {
      userId,
      limit,
      timePeriod,
      chainId,
    },
  });

  const creators: TopCreator[] = [];

  for (const row of res?.data?.squidward_?.cr_contract || []) {
    const creator = row.crc?.user;
    if (creator && creator.id !== userId)
      creators.push({ ...creator, id: creator.id as Address });
  }
  return creators;
};
