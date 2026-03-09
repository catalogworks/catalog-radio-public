import { DataSource } from "typeorm";
import "reflect-metadata";

// Entities
import { Purchase } from "./entities/Purchase";
import { TrackPlay } from "./entities/TrackPlay";
import { PurchaseMethod } from "./entities/PurchaseMethod";
import { PurchaseStatus } from "./entities/PurchaseStatus";

export const AppDataSource = new DataSource({
  type: "postgres",
  // @ts-ignore
  host: process.env.CATALOG_AUDIT_POSTGRES_HOST,
  // @ts-ignore
  port: Number(process.env.CATALOG_AUDIT_POSTGRES_PORT),
  // @ts-ignore
  username: process.env.CATALOG_AUDIT_POSTGRES_USER,
  // @ts-ignore
  password: process.env.CATALOG_AUDIT_POSTGRES_PASSWORD,
  // @ts-ignore
  database: process.env.CATALOG_AUDIT_POSTGRES_DB,
  // entities
  entities: [Purchase, TrackPlay, PurchaseMethod, PurchaseStatus],
  // migrations
  migrations: ["migrations/*.ts", "migrations/*.js"],
  ssl: false,
  extra: {
    max: 5,
  },
  synchronize: false,
});
