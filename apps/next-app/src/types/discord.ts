export type RestApiNotificationOrigin = "/editRelease";

export type RestApiNotificationCategory = "Uploaded Release";

export interface ReleaseInfo {
  releaseLink: string;
  profileLink: string;
  title: string;
  artist: string;
  track?: TrackInfo;
  numberOfTracks?: number;
  releaseType?: "EP" | "Single" | "Album" | "Compilation";
  visibility?: "Scheduled" | "Private" | "Public";
  releaseDate?: string;
}

export interface TrackInfo {
  trackLink: string;
  title: string;
}

export interface UserInfo {
  handle: string;
  name: string;
  profileLink: string;
}

export interface CatalogRestApiPayload {
  release?: ReleaseInfo;
  user?: UserInfo;
  recipient?: UserInfo;
  purchasePrice?: number;
  endpoint: RestApiNotificationOrigin;
  category: RestApiNotificationCategory;
  hasuraError: boolean;
  error?: {
    code: string;
    message: string;
  };
  notifyEng: boolean;
  chainId?: 84532 | 8453;
}
