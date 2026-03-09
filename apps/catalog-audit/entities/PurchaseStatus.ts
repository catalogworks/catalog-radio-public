import { Entity, Column, PrimaryColumn } from "typeorm";

export enum PurchaseStatusEnum {
  INFLIGHT = "inflight",
  PROCESSING = "processing",
  CONFIRMED = "confirmed",
  ERROR = "error",
}

@Entity("purchase_status")
export class PurchaseStatus {
  @PrimaryColumn("text")
  value!: string;

  @Column("text", { nullable: true })
  description!: string | null;
}
