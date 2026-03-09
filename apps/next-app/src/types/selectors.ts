import type {
  Album_Mint_Configurations,
  Featured_Items,
  GetAllCatalogSelectsQuery,
  GetAllTagsWithCountsQuery,
  GetCatalogSelectsQuery,
  GetCrTrackByUrlQuery,
  GetFeaturedItemsQuery,
  GetLegacyTrackByUrlQuery,
  GetLegacyTracksWithLimitQuery,
  GetPlayableReleaseByIdQuery,
  GetPlayableTrackByIdQuery,
  GetProfileCollectionQuery,
  GetProfileByIdOrHandleQuery,
  GetRecentlySupportedRecordsQuery,
  GetRecordsForDashboardQuery,
  GetReleaseByUrlQuery,
  GetReleasesForAllTagsQuery,
  GetReleasesWithLimitQuery,
  GetReleasesWithTagQuery,
  GetUserContextQuery,
  GetUserHomepageCollectionQuery,
  GetWhatPeopleAreListeningToQuery,
  Releases,
  Tags,
  Tracks,
  Users,
  GetTracksByIdsQuery,
  GetDraftReleaseByUrlQuery,
  GetReleaseMetadataByUrlQuery,
  GetCrTrackMetadataByUrlQuery,
} from "@/gql/types/__generated__/hasura/graphql";
import type { FeedRelease, FeedTrack } from "./feed";
import type { Collaborator } from "./collaborators";
import type { Address } from "viem";
import type { UUID } from "./misc";

// ********** ADMIN **********
export type AdminCatalogSelectsRelease =
  GetAllCatalogSelectsQuery["catalog_selects"][0]["release"];
export type AdminCatalogSelectsTrack = NonNullable<
  GetAllCatalogSelectsQuery["catalog_selects"][0]["track"]
>;

// ********** HOME PAGE **********
export type Supporter = {
  id: Address;
  name: string;
  handle: string;
  picture_uri?: string | null;
};
export type HomePageCollectedLegacyTrack = NonNullable<
  NonNullable<
    NonNullable<
      NonNullable<GetUserHomepageCollectionQuery>["users_by_pk"]
    >["owned_cr_tokens"][0]["cr_token"]
  >["track"]
>;
export type HomePageCollectedCrTrack = NonNullable<
  NonNullable<
    NonNullable<
      NonNullable<GetUserHomepageCollectionQuery>["users_by_pk"]
    >["owned_cr_tokens"][0]["cr_token"]
  >["track"]
>;
export type HomePageCollectedRelease = NonNullable<
  NonNullable<
    NonNullable<
      NonNullable<GetUserHomepageCollectionQuery>["users_by_pk"]
    >["owned_cr_albums"][0]["cr_album"]
  >["releases"]
>["release"];
export type HomePagePurchasedCrTrack = NonNullable<
  NonNullable<
    NonNullable<
      NonNullable<
        NonNullable<GetRecentlySupportedRecordsQuery>["squidward_"]
      >["cr_token_purchased"][0]
    >["cr_token"]
  >["track"]
>;
export type HomePagePurchasedLegacyTrack = NonNullable<
  NonNullable<
    NonNullable<
      NonNullable<
        NonNullable<GetRecentlySupportedRecordsQuery>["squidward_"]
      >["cosign_token_purchased"][0]
    >["cosign_token"]
  >["track"]
>;
export type HomePagePurchasedRelease = NonNullable<
  NonNullable<
    NonNullable<
      NonNullable<
        NonNullable<GetRecentlySupportedRecordsQuery>["squidward_"]
      >["cr_album_purchased"][0]
    >["cr_album"]
  >["release"]
>;
export type HomePagePurchasedTrack =
  | HomePagePurchasedCrTrack
  | HomePagePurchasedLegacyTrack;
export type HomePageCollectedTrack =
  | HomePageCollectedCrTrack
  | HomePageCollectedLegacyTrack;

// Catalog Selects
export type HomePageCatalogSelectsRelease = NonNullable<
  GetCatalogSelectsQuery["catalog_selects"][0]["release"]
>;
export type HomePageCatalogSelectsTrack = NonNullable<
  GetCatalogSelectsQuery["catalog_selects"][0]["track"]
>;
export type CatalogSelectsRelease =
  | AdminCatalogSelectsRelease
  | HomePageCatalogSelectsRelease;
export type CatalogSelectsTrack =
  | AdminCatalogSelectsTrack
  | HomePageCatalogSelectsTrack;

// Featured
export type FeaturedItem = GetFeaturedItemsQuery["featured_items"][0];
export type FeaturedRelease = NonNullable<FeaturedItem["release"]>;
export type FeaturedReleaseTrack = FeaturedRelease["tracks"][0]["track"];
export type FeaturedStory = FeaturedItem & FeaturedStoryInsertInput;
export type FeaturedStoryInsertInput = {
  type: "story";
  order: number;
  url: string;
  title: string;
  description: string;
  image_uri: string;
};
export type FeaturedReleaseInsertInput = {
  type: "release";
  release_id: UUID;
} & Pick<Featured_Items, "order" | "description">;

// ********** DASHBOARD **********
export type DashboardRelease = NonNullable<
  NonNullable<GetRecordsForDashboardQuery>["releases"]
>[0];
export type DashboardArchivedTrack = CrTrackWithPath &
  NonNullable<NonNullable<GetRecordsForDashboardQuery>["tracks"]>[0];

export type DashboardReleaseCollaborator = Omit<
  GetRecordsForDashboardQuery["releases"][0]["release_collaborators"][0],
  "id"
>;

export type DashboardDraftReleaseWithCollaborators = {
  isDraft: true;
  collaborators: DashboardReleaseCollaborator[];
} & Omit<
  NonNullable<NonNullable<GetRecordsForDashboardQuery>["draft_releases"]>[0],
  "collaborators"
>;

export type DashboardDraftRelease = { isDraft: true } & NonNullable<
  NonNullable<GetRecordsForDashboardQuery>["draft_releases"]
>[0];

export type DashboardCrTrack = CrTrackWithPath &
  NonNullable<NonNullable<DashboardRelease["tracks"]>[0]>["track"];
export type DashboardTrack = DashboardCrTrack | DashboardArchivedTrack;
export type DashboardItem =
  | DashboardRelease
  | DashboardTrack
  | DashboardDraftReleaseWithCollaborators;

// ********** TAGS **********
export type Tag = Pick<Tags, "id" | "name">;
export type TagWithCount = GetAllTagsWithCountsQuery["tags"][0];
export type TagRelease =
  | GetReleasesWithTagQuery["releases"][0]
  | GetReleasesForAllTagsQuery["releases"][0];

// ********** PROFILE **********
type UserProfileBase = GetProfileByIdOrHandleQuery["catalog_users"][0];
export type UserProfile = Omit<UserProfileBase, "id"> & { id: Address };
export type UserCollection = GetProfileCollectionQuery["users_by_pk"];
export type LocalUserTrackCollection = GetProfileCollectionQuery["tracks"];
export type LocalUserReleasesCollection = GetProfileCollectionQuery["releases"];

// Catalog
export type CatalogLegacyTrack = Omit<
  PlayableTrackHasura,
  "collaborators" | "release"
> &
  GetLegacyTracksWithLimitQuery["tracks"][0];
export type PrefetchedCatalogRelease = UserProfile["releases"][0]; // prefetched on page load
export type LazyFetchedCatalogRelease =
  GetReleasesWithLimitQuery["releases"][0]; // fetched during infinite scroll
export type CatalogRelease =
  | LazyFetchedCatalogRelease
  | PrefetchedCatalogRelease;
export type CatalogItem = CatalogRelease | CatalogLegacyTrack;

// Appears on
export type AppearsOnRelease = NonNullable<
  GetProfileByIdOrHandleQuery["appearsOn"][0]["release"]
>[0];

// Collection
export type CollectedLegacyToken =
  NonNullable<UserCollection>["owned_tokens"][0];
export type CollectedCrToken =
  NonNullable<UserCollection>["owned_cr_tokens"][0];
export type CollectedCrAlbum =
  NonNullable<UserCollection>["owned_cr_albums"][0];
export type CollectedCosignToken =
  NonNullable<UserCollection>["owned_cosign_tokens"][0];
export type CollectedRelease = PlayableReleaseHasura &
  NonNullable<NonNullable<CollectedCrAlbum["cr_album"]>["releases"]>["release"];
export type CollectedLegacyTrack = PlayableTrackHasura &
  NonNullable<CollectedLegacyToken["track"]> &
  NonNullable<CollectedCosignToken["cosign_token"]["track"]>;
export type CollectedCrTrack = NonNullable<
  NonNullable<CollectedCrToken["cr_token"]>["track"]
>;
export type CollectedCosignTrack = NonNullable<
  NonNullable<CollectedCosignToken["cosign_token"]>["track"]
>;
export type CollectedTrack = CollectedCrTrack | CollectedLegacyTrack;
export type CollectionItem = CollectedRelease | CollectedTrack;

// ********** GRID **********
export type GridCrTrack = PlayableTrackHasura &
  (
    | CatalogRelease["tracks"][0]["track"]
    | NonNullable<CollectedRelease>["tracks"][0]["track"]
    | TagRelease["tracks"][0]["track"]
  );
export type GridTrack = CatalogLegacyTrack | CollectedTrack;
export type GridRelease = CatalogRelease | CollectedRelease | TagRelease;
export type GridArtist = GetProfileByIdOrHandleQuery["artists"][0]["user"];
export type GridItem = GridRelease | GridTrack;

// ********** RECORD PAGE **********
export type RecordPageLegacyTrack = PlayableTrackHasura &
  NonNullable<GetLegacyTrackByUrlQuery["tracks"]>[0];
export type RecordPageCrTrack = PlayableCrTrackHasura &
  (GetCrTrackByUrlQuery["tracks"][0] & {
    release_date: string; // this is sus
  });
export type RecordPageCrTrackMetadata = NonNullable<
  GetCrTrackMetadataByUrlQuery["tracks"][0]
>;
export type CrTrackPageRelease = NonNullable<RecordPageCrTrack["release"]>[0];
export type RecordPageTrack = RecordPageCrTrack | RecordPageLegacyTrack;
export type RecordPageRelease = ReleasePageRelease | CrTrackPageRelease;

// ********** TRACKS **********
export type PlayableTrackHasura = NonNullable<
  GetPlayableTrackByIdQuery["tracks_by_pk"]
> & { referral_code?: string | null };
export type RecentlyPlayedTrack = GetTracksByIdsQuery["tracks"][0];

export type PlayableCrTrackHasura = Omit<
  PlayableTrackHasura,
  | "token"
  | "opted_out_of_cosigns"
  | "ipfs_hash_lossy_audio"
  | "ipfs_hash_lossy_artwork"
>;
export type PlayableLegacyTrackHasura = Omit<
  PlayableTrackHasura,
  "collaborators" | "release"
>;
export type TrackWithTags = { tags: { tag: Tag }[] };
export type TrackWithArtist = {
  artist: Pick<Users, "id" | "name" | "handle" | "is_label">;
};
export type CrTrackWithCollaborators = { collaborators: Collaborator[] };
export type LegacyTrackWithReleaseDate = {
  token: { created_at_block_timestamp?: string }[];
  release_date?: never;
};
export type CrTrackWithReleaseDate = Pick<Tracks, "release_date">;
export type TrackWithReleaseDate =
  | LegacyTrackWithReleaseDate
  | CrTrackWithReleaseDate;
export type LegacyTrackWithPath = Pick<Tracks, "short_url"> & {
  artist: Pick<Users, "handle">;
};
export type CrTrackWithPath = Pick<Tracks, "short_url"> & {
  artist: Pick<Users, "handle">;
  release: Pick<Releases, "type" | "short_url">[];
};
export type TrackWithArtists =
  | TrackWithArtist
  | (TrackWithArtist & CrTrackWithCollaborators);
export type TrackWithPath = LegacyTrackWithPath | CrTrackWithPath;
export type TrackWithTitle = Pick<Tracks, "title">;
export type TrackWithDescription = Pick<Tracks, "description">;
export type TrackWithVisibility = Pick<Tracks, "private">;
export type TrackWithChainId = Pick<Tracks, "chain_id">;
export type LegacyTrackWithSupporters = RecordPageLegacyTrack;
export type CrTrackWithSupporters = RecordPageCrTrack | DashboardTrack;
export type TrackWithSupporters =
  | LegacyTrackWithSupporters
  | CrTrackWithSupporters;
export type TrackWithArtwork = Pick<Tracks, "title"> & {
  arweave_tx_id_artwork?: string | null;
  ipfs_hash_lossy_artwork?: string | null;
  artist: Pick<Users, "name">;
};
type PlayableTrackFormats =
  | FeaturedReleaseTrack
  | HomePageCollectedTrack
  | HomePagePurchasedTrack
  | FeedTrack
  | GridTrack
  | GridCrTrack
  | RecordPageTrack
  | RecordPageCrTrack
  | RecordPageLegacyTrack
  | CatalogSelectsTrack
  | RecentlyPlayedTrack;
export type PlayableCrTrack =
  | PlayableCrTrackHasura
  | PlayableReleaseHasura["tracks"][0]["track"]
  | PlayableTrackFormats;
export type PlayableTrack = (
  | PlayableTrackHasura
  | PlayableCrTrack
  | PlayableLegacyTrackHasura
) & { referral_code?: string | null };

// ********** RELEASES **********
export type PlayableReleaseHasura = GetPlayableReleaseByIdQuery["releases"][0];
export type ReleaseWithTags = { tags: { tag: Tag }[] };
export type ReleaseWithDescription = Pick<Releases, "description">;
export type ReleaseWithTrackDurations = {
  tracks: { track: Pick<Tracks, "duration"> }[];
};
export type ReleaseWithCreator = {
  creator: Pick<Users, "id" | "name" | "handle" | "is_label">;
};
export type ReleaseWithCollaborators = {
  release_collaborators: Collaborator[];
};
export type ReleaseWithTitle = Pick<Releases, "title">;
export type ReleaseWithType = Pick<Releases, "type">;
export type ReleaseWithVisibility = Pick<Releases, "is_hidden_by_artist">;
export type ReleaseWithReleaseDate = Pick<Releases, "release_date">;
export type BuyableRelease = Pick<Releases, "price" | "album_id"> & {
  album_mint_configurations?: Pick<
    Album_Mint_Configurations,
    "transaction_id"
  >[];
};
export type ReleaseWithArtists = ReleaseWithCreator &
  ReleaseWithCollaborators &
  ReleaseWithType;
export type ReleaseWithPath = Pick<Releases, "type" | "short_url"> & {
  creator: Pick<Users, "handle">;
};
export type ReleaseWithSupporters = DashboardRelease | RecordPageRelease;
export type ReleasePageRelease = PlayableReleaseHasura &
  GetReleaseByUrlQuery["releases"][0];
export type ReleasePageDraftRelease =
  GetDraftReleaseByUrlQuery["draft_releases"][0];
export type ReleaseWithArtwork = Pick<Releases, "artwork_uri" | "title"> & {
  creator: Pick<Users, "name">;
};
export type PlayableRelease = PlayableReleaseHasura &
  (
    | FeaturedRelease
    | HomePageCollectedRelease
    | HomePagePurchasedRelease
    | FeedRelease
    | GridRelease
    | ReleasePageRelease
    | PlayableReleaseHasura
    | CatalogSelectsRelease
  );

export type ReleaseMetadata = NonNullable<
  NonNullable<GetReleaseMetadataByUrlQuery["releases"]>[0]
>;

// ********** MISC **********
export type QueueableItem = PlayableTrack | PlayableRelease;
export type AuthenticatedUser = Omit<
  NonNullable<GetUserContextQuery["users_by_pk"]>,
  "id"
> & { id: Address };

// ********** RECORDS **********
export type RecordWithCreator =
  | { track: TrackWithArtist }
  | { release: ReleaseWithCreator; track?: never }
  | { release?: never; track: TrackWithArtist };

export type RecordWithCollaborators =
  | {
      draft: DashboardDraftReleaseWithCollaborators;
      track?: never;
      release?: never;
    }
  | {
      release: ReleaseWithCollaborators;
      track: CrTrackWithCollaborators;
      draft?: never;
    }
  | { release: ReleaseWithCollaborators; track?: never; draft?: never }
  | { release?: never; track: CrTrackWithCollaborators; draft?: never };

export type RecordWithArtists =
  | { release: ReleaseWithArtists; track: TrackWithArtists }
  | { release: ReleaseWithArtists; track?: never }
  | { release?: never; track: TrackWithArtists };

export type RecordWithTitle =
  | { release: ReleaseWithTitle; track: TrackWithTitle }
  | { release: ReleaseWithTitle; track?: never }
  | { release?: never; track: TrackWithTitle };

export type RecordWithDescription =
  | { release: ReleaseWithDescription; track: TrackWithDescription }
  | { release: ReleaseWithDescription; track?: never }
  | { release?: never; track: TrackWithDescription };

export type RecordWithVisibility =
  | { release: ReleaseWithVisibility; track: TrackWithVisibility }
  | { release: ReleaseWithVisibility; track?: never }
  | { release?: never; track: TrackWithVisibility };

export type RecordWithReleaseDate =
  | { release: ReleaseWithReleaseDate; track: TrackWithReleaseDate }
  | { release: ReleaseWithReleaseDate; track?: never }
  | { release?: never; track: TrackWithReleaseDate };

export type RecordWithTags =
  | { release: ReleaseWithTags; track: TrackWithTags }
  | { release: ReleaseWithTags; track?: never }
  | { release?: never; track: TrackWithTags };

export type RecordWithPath =
  | { release: ReleaseWithPath; track: CrTrackWithPath }
  | { release: ReleaseWithPath; track?: never }
  | { release?: never; track: TrackWithPath };

export type RecordWithEditPath =
  | { release: ReleaseWithPath; track: CrTrackWithPath }
  | { release: ReleaseWithPath; track?: never }
  | { release?: never; track: CrTrackWithPath };

export type RecordWithArtwork =
  | { draft: DashboardDraftRelease; release?: never; track?: never }
  | { release: ReleaseWithArtwork; track: TrackWithArtwork; draft?: never }
  | { release: ReleaseWithArtwork; track?: never; draft?: never }
  | { release?: never; track: TrackWithArtwork; draft?: never };

export type DashboardRecord =
  | { release: DashboardRelease; track: DashboardTrack }
  | { release: DashboardRelease; track?: never }
  | { release?: never; track: DashboardTrack };

export type CatalogSelectsRecord = {
  id: UUID;
  order: number;
  selected_by_user?: {
    id: Address;
    handle: string;
    picture_uri?: string | null;
  } | null;
} & (
  | { release: CatalogSelectsRelease; track: CatalogSelectsTrack }
  | { release: CatalogSelectsRelease; track?: never }
  | { release?: never; track: CatalogSelectsTrack }
);

export type RecordPageRecord =
  | {
      release: RecordPageRelease;
      track: RecordPageTrack;
    }
  | {
      release: RecordPageRelease;
      track?: never;
    }
  | {
      release?: never;
      track: RecordPageTrack;
    };

export type BuyableCrRecord =
  | { release: BuyableRelease; track: PlayableCrTrack }
  | { release: BuyableRelease; track?: never }
  | { release?: never; track: PlayableCrTrack };

export type BuyableRecord =
  | { release: PlayableRelease & BuyableRelease; track: PlayableCrTrack }
  | { release?: never; track: PlayableTrack }
  | { release: PlayableRelease & BuyableRelease; track?: never };

export type RecentlySupportedRecord = Pick<
  | NonNullable<
      NonNullable<
        NonNullable<GetRecentlySupportedRecordsQuery>["squidward_"]
      >["cr_token_purchased"][0]
    >
  | NonNullable<
      NonNullable<
        NonNullable<GetRecentlySupportedRecordsQuery>["squidward_"]
      >["cosign_token_purchased"][0]
    >,
  "id" | "recipient" | "recipient_user" | "purchased_at_block_number"
> &
  (
    | { release: HomePagePurchasedRelease; track?: never }
    | { release?: never; track: HomePagePurchasedTrack }
  );

export type WhatPeopleAreListeningToRelease =
  GetWhatPeopleAreListeningToQuery["releases"][0];

export type WhatPeopleAreListeningToListener =
  GetWhatPeopleAreListeningToQuery["catalog_users"][0];

export type WhatPeopleAreListeningToRecord = {
  id: string;
  track?: never;
  release: WhatPeopleAreListeningToRelease;
  listener_user: WhatPeopleAreListeningToListener | null | undefined;
  listened_at: string;
};

export type CheckoutData = BuyableRecord & {
  referrerId?: Address;
};

export type PlayableRecord =
  | { release: PlayableRelease; track: PlayableTrack }
  | { release: PlayableRelease; track?: never }
  | { release?: never; track: PlayableTrack };

export type FlattenedPlayableTrack = {
  id: UUID;
  title: string;
  pageTitle: string;
  duration: number;
  formattedDuration: string;
  audioSrc: string;
  artworkSrc: string;
  artworkAlt: string;
  backgroundSrc: string;
  backgroundAlt: string;
  path: string;
  url: string;
  price: number | null;
  isPlayable: boolean;
  tokenContract: Address | null;
  tokenId: string | null;
  isCrTrack: boolean;
  isLegacyTrack: boolean;
  cosignsEnabled: boolean;
  release?: {
    id: UUID;
    type: string;
    shortUrl: string;
  };
  creator: {
    id: Address;
    name: string;
    handle: string;
    avatarUri: string | null;
    playLimit: number | null;
    isLabel: boolean;
  };
  collaborators: Collaborator[];
  displayedCollaborators: Collaborator[];
  showCreator: boolean;
  dynamicPath: (shortUrl: string) => string;
  isReferralRewardsEnabled: boolean;
};

export type FlattenedPlayableRelease = {
  id: UUID;
  title: string;
  pageTitle: string;
  artworkSrc: string;
  artworkAlt: string;
  backgroundSrc: string;
  backgroundAlt: string;
  type: string;
  shortUrl: string;
  url: string;
  path: string;
  dynamicPath: (shortUrl: string) => string;
  numTracks: number;
  price: number | undefined;
  duration: number;
  showCreator: boolean;
  formattedDuration: string;
  isPlayable: boolean;
  contractAddress: Address;
  creator: {
    id: Address;
    name: string;
    handle: string;
    isLabel: boolean;
  };
  collaborators: Collaborator[];
  displayedCollaborators: Collaborator[];
  releaseTracks: PlayableReleaseHasura["tracks"];
  tracks: PlayableTrack[];
  isReferralRewardsEnabled: boolean;
};
