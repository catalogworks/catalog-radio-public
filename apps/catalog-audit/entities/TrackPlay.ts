import { Entity, PrimaryGeneratedColumn, Column, Index } from "typeorm";

@Entity("track_plays")
@Index("idx_track_plays_listener_release_listened_track", [
  "listener_id",
  "release_id",
  "listened_at",
  "track_id",
])
@Index("idx_track_plays_id_listener_track", ["id", "listener_id", "track_id"])
export class TrackPlay {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column("text", { nullable: true })
  @Index("idx_track_plays_listener_id")
  listener_id!: string | null;

  @Column("text")
  @Index("idx_track_plays_track_id")
  track_id!: string;

  @Column("text", { nullable: true })
  release_id!: string | null;

  @Column("timestamptz", { default: () => "NOW()" })
  @Index("idx_track_plays_listened_at")
  listened_at!: Date;

  @Column("text")
  @Index("idx_track_plays_creator_id")
  creator_id!: string;

  @Column({ type: "numeric", nullable: true })
  playback_duration!: number | null;

  @Column("text", { nullable: true })
  source!: string | null;

  @Column("text", { nullable: true })
  client!: string | null;

  @Column({ type: "jsonb", nullable: true })
  metadata!: Record<string, unknown> | null;

  @Column("integer", { default: 84532 })
  @Index("idx_track_plays_chain_id")
  chain_id!: number;
}
