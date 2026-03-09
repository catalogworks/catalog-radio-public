import { MigrationInterface, QueryRunner } from "typeorm";

export class Migrations1741293559072 implements MigrationInterface {
    name = 'Migrations1741293559072'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX "idx_track_plays_id_listener_track" ON "track_plays" ("id", "listener_id", "track_id") `);
        await queryRunner.query(`CREATE INDEX "idx_track_plays_listener_release_listened_track" ON "track_plays" ("listener_id", "release_id", "listened_at", "track_id") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."idx_track_plays_listener_release_listened_track"`);
        await queryRunner.query(`DROP INDEX "public"."idx_track_plays_id_listener_track"`);
    }

}
