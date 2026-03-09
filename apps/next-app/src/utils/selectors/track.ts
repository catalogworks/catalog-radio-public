// Utils
import { formatAsTimestamptz, formatTimestamp } from "../date";
import { getDisplayedCollaborators } from "../collaborators";
import { formatSoundBarTime } from "../strings";
import { getArweaveUri, getFilebaseUrl } from "../links";
import { getCurrentAuction } from "../auctions";
import { getRecordArtwork } from "./record";

// Constants
import {
  BASE_MAINNET_CHAIN_ID,
  BASE_SEPOLIA_CHAIN_ID,
} from "@/constants/chains";
import { MIME_TYPES_MAP, RELEASE_TYPE } from "@/constants/release";
import { CATALOG_URL } from "@/constants/links";

// Types
import type {
  FlattenedPlayableTrack,
  GridTrack,
  LegacyTrackWithReleaseDate,
  PlayableTrack,
  RecordPageLegacyTrack,
  RecordPageRelease,
  RecordPageTrack,
  TrackWithArtist,
  TrackWithArtists,
  TrackWithChainId,
  TrackWithPath,
  TrackWithTags,
  TrackWithReleaseDate,
  CrTrackWithPath,
  RecordPageCrTrack,
} from "@/types/selectors";
import type { Address } from "viem";

export const flattenPlayableTrack = (
  track: PlayableTrack,
): FlattenedPlayableTrack => {
  if (!track) throw new Error("No track provided to flattenPlayableTrack()");

  const audioSrc =
    getArweaveUri(track.arweave_tx_id_compressed_audio) ||
    // @ts-expect-error — all legacy tracks have ipfs_hash_lossy_audio
    getFilebaseUrl(track.ipfs_hash_lossy_audio);

  const { artworkSrc } = getRecordArtwork({ track });

  let backgroundSrc = artworkSrc;

  const isCrTrack = getIsCrTrack(track);
  if (isCrTrack) {
    const releaseBackgroundUri = (track as RecordPageCrTrack).release?.[0]
      ?.background_uri;
    backgroundSrc = releaseBackgroundUri
      ? getFilebaseUrl(releaseBackgroundUri)
      : backgroundSrc;
  }
  const path = getTrackPath(track);
  const isLabel = track.artist.is_label ?? false;
  const creator = {
    id: track.artist.id as Address,
    name: track.artist.name,
    handle: track.artist.handle,
    avatarUri: track.artist.picture_uri ?? null,
    playLimit: track.artist.playback_limit ?? null,
    isLabel,
  };
  const displayedCollaborators =
    isCrTrack && "collaborators" in track
      ? getDisplayedCollaborators({ track })
      : [];
  const release =
    "release" in track && track.release?.[0]
      ? {
          id: track.release?.[0]?.id,
          type: track.release?.[0]?.type,
          shortUrl: track.release?.[0]?.short_url,
        }
      : undefined;

  const showCreator = getShowCreator(
    isLabel,
    displayedCollaborators?.length,
    release?.type as RELEASE_TYPE,
  );

  return {
    id: track.id,
    title: track.title,
    pageTitle: `${getTrackArtistText(track)} - ${track.title}`,
    duration: track.duration,
    formattedDuration: formatSoundBarTime(track.duration),
    showCreator,
    dynamicPath: getDynamicTrackPath(track),
    audioSrc,
    artworkSrc,
    artworkAlt: `Artwork for ${track.title} by ${track.artist.name}`,
    backgroundSrc: backgroundSrc,
    backgroundAlt: `Background for ${track.title} by ${track.artist.name}`,
    path,
    isReferralRewardsEnabled:
      (track as RecordPageCrTrack).artist.cr_contracts?.[0]?.crc?.[0]
        ?.is_referral_reward_enabled ?? false,
    url: CATALOG_URL + path,
    price: track.price, // TODO — handle cosign prices
    isPlayable: track.is_playable,
    isCrTrack,
    isLegacyTrack: !isCrTrack,
    tokenContract: (track.contract_address as Address) ?? null,
    //  // TODO - update getTrackByShortURL to include cr_contracts
    //  tokenContract: (track.contract_address ??
    //   ("cr_contracts" in track.artist
    //     ? track.artist.cr_contracts?.find(
    //         (crc) => crc.chain_id === getChainIdForEnv(),
    //       )?.contract_address
    //     : undefined) ??
    //   token?.token_contract) as Address,
    tokenId:
      track.nft_id ??
      ("token" in track ? track.token?.[0]?.token_id : null) ??
      null,
    cosignsEnabled:
      "opted_out_of_cosigns" in track && !track.opted_out_of_cosigns,
    release,
    creator,
    displayedCollaborators,
    collaborators: // mostly type casting here
      "collaborators" in track
        ? track.collaborators.map((c) => ({
            ...c,
            collaborator_id: c.collaborator_id as Address,
            user: { ...c.user, id: c.user.id as Address },
          }))
        : [],
  };
};

// Return the format from the mime type
export const formatMimeType = (mimeType: string) =>
  MIME_TYPES_MAP[mimeType]?.format ?? "";

export const getPreviewTrackPath = ({
  hash,
  track,
  release,
}: {
  hash: string;
  track: Pick<RecordPageTrack, "short_url">;
  release?: Pick<RecordPageRelease, "creator" | "short_url">;
}) => {
  if (!release) return "";
  return `/${release.creator.handle}/preview/${release.short_url}/track/${track.short_url}?hash=${hash}`;
};

export const getCrTrackTags = (track: TrackWithTags) =>
  track.tags.map(({ tag }) => tag);

export const getTrackPath = (track: TrackWithPath) => {
  const shortUrl = (track as CrTrackWithPath).release?.[0]?.short_url;
  return getDynamicTrackPath(track)(shortUrl);
};

const getDynamicTrackPath = (track: TrackWithPath) => {
  return (releaseShortUrl: string | undefined) => {
    const { artist, short_url: trackShortUrl } = track;
    const { handle } = artist;
    if (
      "release" in track &&
      track.release &&
      track.release[0] &&
      releaseShortUrl
    ) {
      const { type } = track.release[0];
      return type === RELEASE_TYPE.SINGLE
        ? `${handle}/release/${releaseShortUrl}`
        : `${handle}/release/${releaseShortUrl}/track/${trackShortUrl}`;
    }
    return `${handle}/track/${trackShortUrl}`;
  };
};

export const getTrackCreator = (track: TrackWithArtist) => ({
  ...track.artist,
  id: track.artist.id as Address,
});

export const getLegacyTrackOwner = (track: RecordPageLegacyTrack) => {
  const token = track.token[0];
  const { owner } = token;
  const auction = getCurrentAuction(token);
  return (auction?.seller ?? owner) as Address;
};

// we consider a track removed from a release if it has a contract address
export const getIsTrackRemovedFromRelease = (track: GridTrack) => {
  const isCrTrack = getIsCrTrack(track);
  return (
    isCrTrack &&
    "release" in track &&
    !track.release?.[0]?.id &&
    !!track.contract_address
  );
};

export const getLegacyTrackReleaseDate = (track: LegacyTrackWithReleaseDate) =>
  track.token[0].created_at_block_timestamp;

export const getTrackReleaseDate = (track: TrackWithReleaseDate) => {
  const trackHasReleaseDate = "release_date" in track && track.release_date;
  const trackHasTokenCreationDate =
    "token" in track &&
    !!track.token &&
    track.token.length &&
    "created_at_block_timestamp" in track.token[0];

  const releasedAtTimestamp = trackHasReleaseDate
    ? track.release_date
    : trackHasTokenCreationDate && track.token[0].created_at_block_timestamp
      ? track.token[0].created_at_block_timestamp
      : formatAsTimestamptz(new Date());

  return {
    releasedAtTimestamp,
    formattedReleaseDate: formatTimestamp(releasedAtTimestamp),
  };
};

export const getIsCrTrack = (track: TrackWithChainId) =>
  track.chain_id === BASE_SEPOLIA_CHAIN_ID ||
  track.chain_id === BASE_MAINNET_CHAIN_ID;

export const getTrackArtistText = (track: TrackWithArtists) => {
  const { artist } = track;
  const { name, is_label } = artist;
  const displayedCollaborators =
    "collaborators" in track && track.collaborators.length
      ? getDisplayedCollaborators({ track })
      : [];

  const collaboratorsText = displayedCollaborators
    .map(({ user }) => user.name)
    .join(", ");

  return is_label
    ? collaboratorsText
    : `${name}${collaboratorsText ? `, ${collaboratorsText}` : ""}`;
};

export const getShowCreator = (
  creatorIsLabel: boolean,
  numDisplayedCollaborators?: number,
  releaseType?: RELEASE_TYPE,
) =>
  !creatorIsLabel ||
  // for compilations, show label as creator if artists were omitted
  (releaseType === RELEASE_TYPE.COMPILATION && !numDisplayedCollaborators);
