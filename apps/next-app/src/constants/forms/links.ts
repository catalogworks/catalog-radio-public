// Utils
import { removeHttp } from "@/utils/links";
import { z } from "zod";

// Constants
import { Link_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
const { Instagram, Twitter, Bandcamp, Soundcloud, Spotify, AppleMusic, Other } =
  Link_Types_Enum;

const baseStringSchema = z.string({ error: "Links must be a string" }).trim();

// Define regex patterns separately for better readability
const REGEX_PATTERNS = {
  instagram: /^(?:https?:\/\/)?((?:www\.)?instagram\.com\/.{2,30})$/, // https://(www.)instagram.com/[username]
  twitter: /^(?:https?:\/\/)?((?:twitter\.com|x\.com)\/.{1,15})$/, // https://(twitter/x).com/[username]
  bandcamp: // https://[username].bandcamp.com/ or https://bandcamp.com/[username]
    /^(?:https?:\/\/)?(?:[a-zA-Z0-9-_]+\.bandcamp\.com\/?|bandcamp\.com\/[a-zA-Z0-9-_]{3,40}\/?$)/,
  soundcloud: /^(?:https?:\/\/)?(soundcloud\.com\/.{2,25})$/, // https://soundcloud.com/[username]
  spotify: // https://open.spotify.com/artist/[artistId] or https://open.spotify.com/user/[userId]
    /^(?:https?:\/\/)?(open\.spotify\.com\/(?:artist\/[a-zA-Z0-9]{22}|user\/[a-zA-Z0-9-_]{3,32}))$/,
  appleMusic: // https://music.apple.com/[country]/artist/[artistName]/[artistId] or https://music.apple.com/profile/[username]
    /^(?:https?:\/\/)?(music\.apple\.com\/(?:(?:[a-z]{2}\/artist\/[a-z0-9-]+\/\d+)|(?:profile\/[a-zA-Z0-9-_]{2,40})))$/,
  other: // allows up to 2 subdomains
    /^(?:https?:\/\/)?[a-zA-Z0-9][a-zA-Z0-9-_]*(?:\.[a-zA-Z0-9][a-zA-Z0-9-_]*){0,2}\.[a-zA-Z]{2,}(?:\/[^\s]*)?$/,
} as const;

// Create a helper function for common schema pattern
const createLinkSchema = ({
  pattern,
  message,
}: { pattern: RegExp; message: string }) =>
  baseStringSchema
    .transform((url) => {
      try {
        const u = new URL(url.startsWith("http") ? url : `https://${url}`);
        return `${u.origin}${u.pathname}`;
      } catch {
        return url.split("?")[0];
      }
    })
    .refine((url) => pattern.test(url), { message })
    .transform((url) => removeHttp(url))
    .optional()
    .or(z.literal(""));

const instagramSchema = createLinkSchema({
  pattern: REGEX_PATTERNS.instagram,
  message: "Enter a valid Instagram profile link",
});

const twitterSchema = createLinkSchema({
  pattern: REGEX_PATTERNS.twitter,
  message: "Enter a valid Twitter profile link",
});

const bandcampSchema = createLinkSchema({
  pattern: REGEX_PATTERNS.bandcamp,
  message: "Enter a valid Bandcamp profile link",
});

const soundcloudSchema = createLinkSchema({
  pattern: REGEX_PATTERNS.soundcloud,
  message: "Enter a valid SoundCloud profile link",
});

const spotifySchema = createLinkSchema({
  pattern: REGEX_PATTERNS.spotify,
  message: "Enter a valid Spotify profile link",
});

const appleMusicSchema = createLinkSchema({
  pattern: REGEX_PATTERNS.appleMusic,
  message: "Enter a valid Apple Music profile link",
});

const otherLinkSchema = createLinkSchema({
  pattern: REGEX_PATTERNS.other,
  message: "Enter a valid link",
});

export const userLinksSchema = z
  .object({
    [Instagram]: instagramSchema,
    [Twitter]: twitterSchema,
    [Bandcamp]: bandcampSchema,
    [Soundcloud]: soundcloudSchema,
    [Spotify]: spotifySchema,
    [AppleMusic]: appleMusicSchema,
    [Other]: otherLinkSchema,
  })
  .optional();
