// Constants
import { BASESCAN_URL, MARKETPLACE_URL } from "@/constants/links";

// Types
import type { Link_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import { ProfileLink } from "@/types/users";
import type { Address } from "viem";

// Utils
import { appendReferralCode } from "./referralRewards";

const { INSTAGRAM, TWITTER, BANDCAMP, SOUNDCLOUD, SPOTIFY, APPLE_MUSIC } =
  ProfileLink;

export const getFilebaseUrl = (cid?: string | null) => {
  if (!cid) return "";
  const hash = cid.startsWith("ipfs://") ? cid.slice(7) : cid;
  return `https://catalog.myfilebase.com/ipfs/${hash}`;
};

export const getArweaveUri = (cid?: string | null) => {
  if (!cid) return "";
  const hash = cid.startsWith("ar://") ? cid.split("ar://")[1] : cid;

  // note: mutable refs in irys are broken right now, and bunny net points to them
  //return `https://arweave-m.b-cdn.net/${hash}`;
  return `https://gateway.irys.xyz/${hash}`;
};

export const getArweaveGatewayUri = (cid?: string) => {
  if (!cid) return "";
  // handle case where input is already a CDN gateway url
  // NOTE: irys /mutable/ links are broken atm, so removing temporarily
  // NOTE: irys mutable refs are only useful for NFT metadata
  if (cid.startsWith("https://arweave-m.b-cdn.net/")) {
    const hash = cid.split("https://arweave-m.b-cdn.net/")[1];
    return `https://gateway.irys.xyz/${hash}`;
  }
  if (cid.startsWith("https://gateway.irys.xyz/")) {
    const hash = cid.split("https://gateway.irys.xyz/")[1];
    return `https://gateway.irys.xyz/${hash}`;
  }
  if (cid.startsWith("ar://")) {
    const hash = cid.split("ar://")[1];
    return `https://gateway.irys.xyz/${hash}`;
  }
  return `https://gateway.irys.xyz/${cid}`;
};

export const getArweaveCdnUri = (uri: string): string =>
  uri.replace("arweave.net", "arweave-m.b-cdn.net");

export const getMarketplaceProfileUrl = (handle?: string) => {
  if (!handle) return "";
  return `${MARKETPLACE_URL}${handle}`;
};

export const getTwitterShareUrl = (url?: string, referralCode?: string) => {
  if (!url) return "";

  let shareUrl = url;
  if (referralCode) {
    shareUrl = appendReferralCode(url, referralCode);
  }

  const tweetText = encodeURIComponent(shareUrl);
  return `https://x.com/intent/tweet?url=${tweetText}`;
};

export const removeHttp = (url: string) =>
  url ? url.replace(/^https?:\/\//, "") : url;

export const getBasescanUrlForAddress = (address: Address) =>
  `${BASESCAN_URL}address/${address}`;

export const getBasescanUrlForTx = (txHash: Address) =>
  `${BASESCAN_URL}tx/${txHash}`;

// Returns the handle and shortUrl from a catalog.works url
export const parseRecordUrl = (url?: string) => {
  if (!url || !url.startsWith("https://catalog.works/")) return null;
  try {
    const urlObj = new URL(url);
    if (!urlObj.hostname.includes("catalog.works")) return null;

    const pathParts = urlObj.pathname.split("/").filter(Boolean);
    const handle = pathParts[0];

    if (pathParts[1] === "track") return { handle, shortUrl: pathParts[2] }; // /[handle]/track/[trackShortUrl]
    if (pathParts[2] === "track") return { handle, shortUrl: pathParts[3] }; // /[handle]/[releaseShortUrl]/track/[trackShortUrl]
    if (pathParts[1] === "release") return { handle, shortUrl: pathParts[2] }; // /[handle]/release/[releaseShortUrl]

    return null;
  } catch (_error) {
    return null;
  }
};

export const getIconForLinkType = (type: string) => {
  switch (type) {
    case INSTAGRAM:
      return "/assets/icons/logos/instagram.svg";
    case TWITTER:
      return "/assets/icons/logos/x.svg";
    case BANDCAMP:
      return "/assets/icons/logos/bandcamp.svg";
    case SOUNDCLOUD:
      return "/assets/icons/logos/soundcloud.svg";
    case APPLE_MUSIC:
      return "/assets/icons/logos/apple-music.svg";
    case SPOTIFY:
      return "/assets/icons/logos/spotify.svg";
    default:
      return "/assets/icons/misc/external-link.svg";
  }
};

export const formatLinkType = (type: string) => {
  switch (type) {
    case TWITTER:
      return "Twitter";
    case INSTAGRAM:
      return "Instagram";
    case BANDCAMP:
      return "Bandcamp";
    case SOUNDCLOUD:
      return "SoundCloud";
    case APPLE_MUSIC:
      return "Apple Music";
    case SPOTIFY:
      return "Spotify";
    default:
      return "External link";
  }
};

export const getLinkPlaceholder = (type: string) => {
  switch (type) {
    case TWITTER:
      return "x.com/you";
    case INSTAGRAM:
      return "instagram.com/you";
    case BANDCAMP:
      return "you.bandcamp.com";
    case SOUNDCLOUD:
      return "soundcloud.com/you";
    case APPLE_MUSIC:
      return "music.apple.com/us/artist/you/id";
    case SPOTIFY:
      return "open.spotify.com/artist/you";
    default:
      return "you.com";
  }
};

const ensureHttps = (url: string) => {
  if (!url) return url;
  const trimmedUrl = url.trim();
  if (trimmedUrl.startsWith("http://"))
    return trimmedUrl.replace("http://", "https://");
  if (trimmedUrl.startsWith("https://")) return trimmedUrl;
  return `https://${trimmedUrl}`;
};

// ensures all links have https & are in the correct format for the database insert
export const formatLinksForInsert = (
  links: Partial<Record<ProfileLink, string>>,
  userId: Address,
) =>
  Object.entries(links)
    .map(([type, url]) => {
      if (!url) return; // filter out blank links
      return {
        type: type as Link_Types_Enum,
        url: ensureHttps(url),
        user_id: userId,
      };
    })
    .filter((link) => !!link);
