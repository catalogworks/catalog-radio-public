import {
  Entity,
  Column,
  Index,
  Check,
  ManyToOne,
  JoinColumn,
  PrimaryColumn,
} from "typeorm";
import { PurchaseStatus } from "./PurchaseStatus";
import { PurchaseMethod } from "./PurchaseMethod";

@Entity("purchases")
@Check(
  "exactly_one_content",
  "(((track_id IS NOT NULL) AND (release_id IS NULL)) OR ((track_id IS NULL) AND (release_id IS NOT NULL)))",
)
export class Purchase {
  @PrimaryColumn("uuid")
  id!: string;

  @Column("text")
  @Index("idx_purchases_buyer_id")
  buyer_id!: string;

  @Column("text")
  @Index("idx_purchases_creator_id")
  creator_id!: string;

  @Column("text", { nullable: true })
  @Index("idx_purchases_track_id")
  track_id!: string | null;

  @Column("text", { nullable: true })
  @Index("idx_purchases_release_id")
  release_id!: string | null;

  @Column("timestamptz", { default: () => "NOW()" })
  purchased_at!: Date;

  @Column("timestamptz", { default: () => "NOW()" })
  updated_at!: Date;

  @Column({ type: "numeric", nullable: true })
  purchase_price!: number | null;

  @Column({ type: "numeric", nullable: true })
  listed_price!: number | null;

  @Column("integer", { default: 84532 })
  @Index("idx_purchases_chain_id")
  chain_id!: number;

  @ManyToOne(() => PurchaseStatus)
  @JoinColumn([
    {
      name: "status",
      referencedColumnName: "value",
      foreignKeyConstraintName: "purchases_status_fkey",
    },
  ])
  status_relation!: PurchaseStatus;

  @Column("text")
  @Index("idx_purchases_status")
  status!: string;

  @ManyToOne(() => PurchaseMethod)
  @JoinColumn([
    {
      name: "purchase_method",
      referencedColumnName: "value",
      foreignKeyConstraintName: "purchases_purchase_method_fkey",
    },
  ])
  method_relation!: PurchaseMethod;

  @Column("text")
  purchase_method!: string;

  @Column("text", { nullable: true })
  error_code!: string | null;

  @Column("text", { nullable: true })
  transaction_hash!: string | null;

  @Column("text", { nullable: true })
  paypal_order_id!: string | null;

  @Column("text", { nullable: true })
  @Index("idx_purchases_paypal_payment_country_code")
  paypal_payment_country_code!: string | null;

  @Column("boolean", { default: null, nullable: true })
  @Index("idx_purchases_required_fee_slippage")
  required_fee_slippage!: boolean | null;
}
