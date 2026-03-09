"use server";
import "server-only";

// Utils
import { captureException, setContext } from "@sentry/nextjs";
import { makeGqlRequest } from "@/utils/requests";
import { getPool } from "@/utils/db/pool";
import jwt from "jsonwebtoken";

// Constants
import {
  GetTracksByIdsDocument,
  type GetTracksByIdsQuery,
} from "@/gql/types/__generated__/hasura/graphql";

// Types
import type { Address } from "viem";

type RecentlyPlayed =
  | {
      results: GetTracksByIdsQuery["tracks"];
      error?: never;
    }
  | {
      results?: never;
      error: string;
    };

export const getRecentlyPlayed = async (
  jwtToken: string,
  limit = 5,
): Promise<RecentlyPlayed> => {
  let userId: Address | undefined;

  try {
    const pool = getPool();

    const decoded = jwt.verify(jwtToken, process.env.JWT_SECRET_KEY ?? "") as {
      user: { id: Address };
    };

    const query = `
      SELECT track_id, MAX(listened_at) as listened_at
      FROM track_plays
      WHERE listener_id = $1 AND release_id IS NOT NULL
      GROUP BY track_id
      ORDER BY listened_at DESC
      LIMIT $2
    `;
    const userId = decoded.user.id;
    const result = await pool.query(query, [userId, limit]);
    const trackIds = result.rows.map((x) => x.track_id);

    const res = await makeGqlRequest({
      operation: GetTracksByIdsDocument,
      vars: { trackIds },
    });

    res.data?.tracks.sort(
      (a, b) => trackIds.indexOf(a.id) - trackIds.indexOf(b.id),
    );
    return { results: res.data?.tracks.slice(0, 5) || [] };
  } catch (e) {
    setContext("getRecentlyPlayed() data", { userId, jwtIsPresent: !!jwt });
    captureException(e);
    return { error: "Could not load recently played" };
  }
};
