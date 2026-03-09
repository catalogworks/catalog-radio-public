const { MigrationInterface, QueryRunner } = require("typeorm");

module.exports = class Migrations1736890167460 {
  async up(queryRunner) {
    await queryRunner.query(`
    ALTER TABLE track_plays
      ALTER COLUMN listener_id DROP NOT NULL;
    `);
  }

  async down(queryRunner) {
    await queryRunner.query(`
    ALTER TABLE track_plays
      ALTER COLUMN listener_id SET NOT NULL;
    `);
  }
};
