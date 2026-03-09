import { Pool } from "pg";

// Global singleton pool to avoid exhausting connections in serverless environments
let globalPool: Pool | null = null;

export const getPool = (): Pool => {
  if (!globalPool) {
    const connectionString = process.env.CATALOG_AUDIT_DATABASE_URL;

    if (!connectionString) {
      throw new Error("CATALOG_AUDIT_DATABASE_URL is not defined");
    }

    // Let the connection string handle SSL configuration by default
    // Only override SSL settings if explicitly needed via env var
    const sslConfig = process.env.POSTGRES_DISABLE_SSL === "true"
      ? { rejectUnauthorized: false }
      : undefined; // Let pg use connection string SSL settings

    globalPool = new Pool({
      connectionString,
      ssl: sslConfig,
      max: 10, // Maximum number of clients in the pool
      idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
      connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
    });
  }
  return globalPool;
};
