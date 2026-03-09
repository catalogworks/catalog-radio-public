import type {
  ReleaseHit,
  TagHit,
  TrackHit,
  UserHit,
} from "@catalogworks/search-utils/hits";
export interface BaseHit {
  id: string;
  [key: string]: unknown;
}

export type SearchResult = UserHit | ReleaseHit | TrackHit | TagHit;

export enum SearchTabs {
  ALL = "ALL",
  CREATORS = "ARTISTS & LABELS",
  RELEASES = "RELEASES",
  TRACKS = "TRACKS",
  PROFILES = "PROFILES",
}

export enum SearchResultIndexUid {
  USER = "users",
  RELEASE = "releases",
  TRACK = "tracks",
  TAG = "tags",
}
