module.exports = class Migrations1736887344892 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE track_plays (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        listener_id TEXT NOT NULL,
        track_id TEXT NOT NULL,
        release_id TEXT,
        listened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        creator_id TEXT NOT NULL,
        playback_duration NUMERIC,
        source TEXT,
        client TEXT,
        metadata JSONB,
        chain_id INTEGER NOT NULL DEFAULT 84532
      )
    `);

    // Optional: Add indexes for performance
    await queryRunner.query(`
      CREATE INDEX idx_track_plays_track_id ON track_plays(track_id);
      CREATE INDEX idx_track_plays_creator_id ON track_plays(creator_id);
      CREATE INDEX idx_track_plays_listened_at ON track_plays(listened_at);
      CREATE INDEX idx_track_plays_chain_id ON track_plays(chain_id);
    `);
  }

  async down(queryRunner) {
    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_track_plays_track_id;
      DROP INDEX IF EXISTS idx_track_plays_creator_id;
      DROP INDEX IF EXISTS idx_track_plays_listened_at;
      DROP INDEX IF EXISTS idx_track_plays_chain_id;
      DROP TABLE track_plays
    `);
  }
};
