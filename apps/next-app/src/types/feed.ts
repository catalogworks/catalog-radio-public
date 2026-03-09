// Types
import type {
  GetFeedByUserIdQuery,
  GetTopCreatorsByVolumeQuery,
  GetRecentlyReleasedCreatorsProdQuery,
} from "@/gql/types/__generated__/hasura/graphql";
import type { Address } from "viem";
import type { UUID } from "./misc";

export enum FeedItemType {
  Release = 0,
  Purchase = 1,
}

export interface FeedUser {
  id: Address;
  handle: string;
  name: string;
  picture_uri?: string;
  referral_code?: string;
}

export interface FeedItem {
  id: UUID;
  type: FeedItemType;
  timestamp: string;
  user: FeedUser;
  track?: FeedTrack;
  release?: FeedRelease;
  sequenceId: number;
}

export type CrAlbumPurchase = NonNullable<
  GetFeedByUserIdQuery["squidward_"]
>["cr_album_purchased"][0];

type RequiredAndNonNullable<T> = {
  [P in keyof T]-?: NonNullable<T[P]>;
};

export type FeedAlbumPurchase = RequiredAndNonNullable<CrAlbumPurchase>;

export type CrTokenPurchase = NonNullable<
  GetFeedByUserIdQuery["squidward_"]
>["cr_token_purchased"][0];

export type CrTokenPurchaseToken = NonNullable<CrTokenPurchase["cr_token"]>;

export type FeedTrack = NonNullable<CrTokenPurchaseToken["track"]>;

export type FeedTrackPurchase = RequiredAndNonNullable<CrTokenPurchase>;

export type FeedRelease =
  | GetFeedByUserIdQuery["releases"][0]
  | NonNullable<
      NonNullable<
        NonNullable<CrAlbumPurchase["cr_album"]>["releases"]
      >["release"]
    >;

export interface FeedResults {
  cr_album_purchased: FeedAlbumPurchase[];
  cr_token_purchased: FeedTrackPurchase[];
  releases: GetFeedByUserIdQuery["releases"];
}

export type TopCreator = NonNullable<
  NonNullable<
    GetTopCreatorsByVolumeQuery["squidward_"]
  >["cr_contract"][0]["crc"]
>["user"] & {
  id: Address;
};

export type RecentlyReleasedCreator =
  GetRecentlyReleasedCreatorsProdQuery["catalog_users"][0] & {
    id: Address;
  };

export type FeedCursor = {
  albumCursor: string;
  tokenCursor: string;
  releaseCursor: string;
};
