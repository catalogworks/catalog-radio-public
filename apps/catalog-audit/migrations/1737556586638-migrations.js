module.exports = class Migrations1737556586638 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TYPE purchase_method_enum AS ENUM ('PayPal', 'Credit/Debit Card', 'USDC', 'Apple Pay');

      CREATE TABLE purchase_method (
        value TEXT PRIMARY KEY,
        description TEXT
      );

      INSERT INTO purchase_method (value) VALUES
        ('PayPal'),
        ('Credit/Debit Card'),
        ('USDC'),
        ('Apple Pay');

      CREATE TYPE purchase_status_enum AS ENUM ('inflight', 'processing', 'confirmed', 'error');

      CREATE TABLE purchase_status (
        value TEXT PRIMARY KEY,
        description TEXT
      );

      INSERT INTO purchase_status (value) VALUES
        ('inflight'),
        ('processing'),
        ('confirmed'),
        ('error');

      CREATE TABLE purchases (
        id UUID PRIMARY KEY,
        buyer_id TEXT NOT NULL,
        creator_id TEXT NOT NULL,
        track_id TEXT,
        release_id TEXT,
        purchased_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        purchase_price NUMERIC,
        listed_price NUMERIC,
        chain_id INTEGER NOT NULL DEFAULT 84532,
        status TEXT NOT NULL,
        purchase_method TEXT NOT NULL,
        error_code TEXT,
        transaction_hash TEXT,
        paypal_order_id TEXT,
        FOREIGN KEY (status) REFERENCES purchase_status(value),
        FOREIGN KEY (purchase_method) REFERENCES purchase_method(value),
        CONSTRAINT exactly_one_content CHECK (
          (track_id IS NOT NULL AND release_id IS NULL) OR
          (track_id IS NULL AND release_id IS NOT NULL)
        )
      );

      CREATE OR REPLACE FUNCTION update_modified_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

      CREATE TRIGGER update_purchases_modtime
      BEFORE UPDATE ON purchases
      FOR EACH ROW
      EXECUTE FUNCTION update_modified_column();

      CREATE INDEX idx_purchases_buyer_id ON purchases(buyer_id);
      CREATE INDEX idx_purchases_creator_id ON purchases(creator_id);
      CREATE INDEX idx_purchases_track_id ON purchases(track_id);
      CREATE INDEX idx_purchases_release_id ON purchases(release_id);
      CREATE INDEX idx_purchases_status ON purchases(status);
      CREATE INDEX idx_purchases_chain_id ON purchases(chain_id);
    `);
  }

  async down(queryRunner) {
    await queryRunner.query(`
      DROP TRIGGER IF EXISTS update_purchases_modtime ON purchases;
      DROP FUNCTION IF EXISTS update_modified_column();

      DROP INDEX IF EXISTS idx_purchases_buyer_id;
      DROP INDEX IF EXISTS idx_purchases_creator_id;
      DROP INDEX IF EXISTS idx_purchases_track_id;
      DROP INDEX IF EXISTS idx_purchases_release_id;
      DROP INDEX IF EXISTS idx_purchases_status;
      DROP INDEX IF EXISTS idx_purchases_chain_id;

      DROP TABLE IF EXISTS purchases;
      DROP TABLE IF EXISTS purchase_status;
      DROP TYPE IF EXISTS purchase_status_enum;
    `);
  }
};
