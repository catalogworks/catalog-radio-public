import { MigrationInterface, QueryRunner } from "typeorm";

export class Migrations1738976565482 implements MigrationInterface {
    name = 'Migrations1738976565482'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "purchases" ADD "paypal_payment_country_code" text`);
        await queryRunner.query(`ALTER TABLE "purchases" ADD "required_fee_slippage" boolean`);
        await queryRunner.query(`CREATE INDEX "idx_purchases_paypal_payment_country_code" ON "purchases" ("paypal_payment_country_code") `);
        await queryRunner.query(`CREATE INDEX "idx_purchases_required_fee_slippage" ON "purchases" ("required_fee_slippage") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."idx_purchases_required_fee_slippage"`);
        await queryRunner.query(`DROP INDEX "public"."idx_purchases_paypal_payment_country_code"`);
        await queryRunner.query(`ALTER TABLE "purchases" DROP COLUMN "required_fee_slippage"`);
        await queryRunner.query(`ALTER TABLE "purchases" DROP COLUMN "paypal_payment_country_code"`);
    }

}
