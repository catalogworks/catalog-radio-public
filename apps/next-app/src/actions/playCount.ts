"use server";

// Utils
import { getPool } from "@/utils/db/pool";
import { validateJWT } from "@/utils/validateJWT";

/**
 * Records the play count for a listener
 * @param track_id - track that has been listened
 * @param release_id - release_id if one exists
 * @param creator_id - creator_id of the track being listened to
 * @param listener_id - listener to record play count towards (if user is logged in)
 * @param jwt_token JWT token for authentication (if user is logged in)
 * @returns {Promise<void>} A promise that resolves when play count is recorded
 */
export const recordPlayCount = async (
  track_id: string,
  release_id: string | undefined,
  creator_id: string,
  chain_id: number,
  listener_id?: string,
  jwt_token?: string,
) => {
  try {
    const { success, error } = validateJWT(listener_id, jwt_token);
    if (!success) {
      return { success: false, error };
    }

    try {
      const pool = getPool();
      const result = await pool.query(
        `
        INSERT INTO track_plays
        (listener_id, track_id, creator_id, release_id, listened_at, chain_id)
        VALUES ($1, $2, $3, $4, NOW(), $5)
        ON CONFLICT DO NOTHING
        RETURNING id
        `,
        [listener_id, track_id, creator_id, release_id, chain_id],
      );

      return {
        success: true,
        insertId: result.rows[0]?.id,
      };
    } catch (error) {
      console.error("Failed to record play count:", error);
      return { success: false, error: "failed to record play count" };
    }
  } catch (error) {
    return { success: false, error: "Invalid JWT token" };
  }
};

/**
 * Updates playback_duration for a specific track_play row
 * @param id - row id to be updated
 * @param duration - duration to update to
 * @param track_id - track id of row to be updated
 * @param listener_id - optional userId of listener
 * @param jwt_token - optional json webtoken (should match listener_id)
 * */
export const updateTrackPlayDuration = async (
  id: string,
  duration: number,
  track_id: string,
  listener_id?: string,
  jwt_token?: string,
) => {
  const { success, error } = validateJWT(listener_id, jwt_token);
  if (!success) {
    return { success: false, error };
  }

  try {
    const pool = getPool();
    // include track_id and listener_id in WHERE to make it more difficult to spoof
    // id as UUID also makes it quite hard to "guess" ids to update
    const updateQuery = listener_id
      ? `
        UPDATE track_plays
        SET playback_duration = $1
        WHERE id = $2 AND listener_id = $3 AND track_id = $4
      `
      : `
        UPDATE track_plays
        SET playback_duration = $1
        WHERE id = $2 AND track_id = $3
      `;

    const queryParams = listener_id
      ? [duration, id, listener_id, track_id]
      : [duration, id, track_id];

    await pool.query(updateQuery, queryParams);

    return {
      success: true,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Database update failed",
    };
  }
};
