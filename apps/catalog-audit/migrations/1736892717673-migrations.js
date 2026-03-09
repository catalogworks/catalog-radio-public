const { MigrationInterface, QueryRunner } = require("typeorm");

module.exports = class Migrations1736892717673 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE INDEX idx_track_plays_listener_id ON track_plays(listener_id);
    `);
  }

  async down(queryRunner) {
    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_track_plays_listener_id;
    `);
  }
};
