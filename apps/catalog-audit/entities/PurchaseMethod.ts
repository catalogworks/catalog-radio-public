import { Entity, Column, PrimaryColumn } from "typeorm";

export enum PurchaseMethodEnum {
  PAYPAL = "PayPal",
  CREDIT_DEBIT = "Credit/Debit Card",
  USDC = "USDC",
  APPLE_PAY = "Apple Pay",
}

@Entity("purchase_method")
export class PurchaseMethod {
  @PrimaryColumn("text")
  value!: string;

  @Column("text", { nullable: true })
  description!: string | null;
}
