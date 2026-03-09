// Types
import type {
  SearchArtistsByNameQuery,
  Users,
} from "@/gql/types/__generated__/hasura/graphql";
import type { Address } from "viem";
import type { UUID } from "./misc";

export type UpdateAccountSettingsRequestBody = {
  userId: Address;
  email?: string | undefined;
  playLimit?: number | undefined;
};

export type UpdateProfileSettingsRequestBody = {
  userId: Address;
  name: string;
  handle: string;
};

export type BasicUser = Omit<
  Pick<Users, "id" | "handle" | "name" | "picture_uri">,
  "id"
> & { id: Address; followers?: { id: UUID }[] };

export type UserSearchResult = Pick<
  Users,
  "id" | "name" | "handle" | "picture_uri"
> & {
  email?: string;
};

export type EventUser = {
  id: Address | string;
  name: string;
  handle: string;
  isC2Artist?: boolean;
  isLabel?: boolean;
};

export type FormattedSplitRecipient = {
  id: Address;
  percentAllocation: number;
  href: string;
  name?: string;
  handle?: string;
  picture_uri?: string;
};

export type ArtistSearchResult =
  SearchArtistsByNameQuery["catalog_users"][number] & {
    isNewArtist?: boolean;
    email?: string;
  };

// Type for artists both release and track artists
export type FormArtist = {
  uuid: string;
  id: Address | UUID;
  name: string;
  handle: string;
  pictureUri?: string;
  email?: string;
};

export enum ProfileLink {
  INSTAGRAM = "INSTAGRAM",
  TWITTER = "TWITTER",
  BANDCAMP = "BANDCAMP",
  SOUNDCLOUD = "SOUNDCLOUD",
  APPLE_MUSIC = "APPLE_MUSIC",
  SPOTIFY = "SPOTIFY",
  OTHER = "OTHER",
}
