// Utils
import {
  flattenPlayableTrack,
  formatMimeType,
  getCrTrackTags,
  getTrackArtistText,
  getTrackCreator,
  getTrackPath,
  getTrackReleaseDate,
} from "./track";
import { getFilebaseUrl, getArweaveUri, getTwitterShareUrl } from "../links";
import {
  flattenPlayableRelease,
  getReleaseArtistText,
  getReleaseCreator,
  getReleasePath,
  getReleaseReleaseDate,
  getReleaseTags,
} from "./release";
import { formatUsd, shortenText } from "../strings";

// Types
import type {
  BuyableCrRecord,
  PlayableRecord,
  RecordPageRecord,
  RecordWithArtists,
  RecordWithArtwork,
  RecordWithCreator,
  RecordWithDescription,
  RecordWithEditPath,
  RecordWithPath,
  RecordWithReleaseDate,
  RecordWithTags,
  RecordWithTitle,
  RecordWithVisibility,
  Tag,
} from "@/types/selectors";

export const flattenPlayableRecord = ({ release, track }: PlayableRecord) => {
  const {
    id: releaseId = undefined,
    title: releaseTitle = undefined,
    creator: releaseCreator = undefined,
    collaborators: releaseCollaborators = [],
    displayedCollaborators: displayedReleaseCollaborators = undefined,
    artworkSrc: releaseArtworkSrc = undefined,
    backgroundSrc: releaseBackgroundSrc = undefined,
    path: releasePath = undefined,
    url: releaseUrl = undefined,
    numTracks = undefined,
    price: releasePrice = undefined,
    duration: releaseDuration = undefined,
    formattedDuration: formattedReleaseDuration = undefined,
    isPlayable: releaseIsPlayable = undefined,
    type: releaseType = undefined,
    contractAddress: releaseContractAddress = undefined,
    showCreator: releaseShowCreator = undefined,
    dynamicPath: dynamicReleasePath = undefined,
    isReferralRewardsEnabled: releaseIsReferralRewardsEnabled = undefined,
  } = release ? flattenPlayableRelease(release) : {};
  const {
    id: trackId = undefined,
    title: trackTitle = undefined,
    creator: trackCreator = undefined,
    collaborators: trackCollaborators = undefined,
    displayedCollaborators: displayedTrackCollaborators = undefined,
    artworkSrc: trackArtworkSrc = undefined,
    backgroundSrc: trackBackgroundSrc = undefined,
    price: trackPrice = undefined,
    duration: trackDuration = undefined,
    formattedDuration: formattedTrackDuration = undefined,
    isPlayable: trackIsPlayable = undefined,
    cosignsEnabled = undefined,
    path: trackPath = undefined,
    dynamicPath: dynamicTrackPath = undefined,
    url: trackUrl = undefined,
    isCrTrack = undefined,
    isLegacyTrack = undefined,
    tokenContract: trackContractAddress = undefined,
    showCreator: trackShowCreator = undefined,
    isReferralRewardsEnabled: trackIsReferralRewardsEnabled = undefined,
  } = track ? flattenPlayableTrack(track) : {};

  const title = trackTitle ?? releaseTitle;
  const creator = trackCreator ?? releaseCreator;
  const price = trackPrice ?? releasePrice;
  const url = trackUrl ?? releaseUrl ?? "";

  if (!creator) throw new Error("'creator' is missing from track or release");

  return {
    track,
    release,
    id: trackId ?? releaseId,
    showCreator: trackShowCreator ?? releaseShowCreator,
    title,
    creator,
    artworkSrc: (trackArtworkSrc || releaseArtworkSrc) as string, // one of these should always be available
    artworkAlt: `Artwork for ${title} by ${creator.name}`,
    backgroundSrc: (trackBackgroundSrc || releaseBackgroundSrc) as string, // one of these should always be available
    backgroundArtwork: `Background for ${title} by ${creator.name}`,
    duration: trackDuration ?? releaseDuration,
    formattedDuration: (formattedTrackDuration ??
      formattedReleaseDuration) as string, // one of these should always be available
    trackDuration,
    formattedTrackDuration,
    isPlayable: trackIsPlayable ?? releaseIsPlayable ?? true,
    price,
    formattedPrice: formatUsd(Number(price)),
    numTracks: track ? 1 : numTracks,
    url,
    path: trackPath ?? releasePath,
    dynamicPath: dynamicTrackPath ?? dynamicReleasePath,
    releasePath,
    twitterHref: getTwitterShareUrl(url),
    getTwitterHref: (referralCode?: string) =>
      getTwitterShareUrl(url, referralCode),
    releaseType,
    contractAddress: releaseContractAddress ?? trackContractAddress,
    isCrTrack,
    isLegacyTrack,
    purchasesDisabled: isLegacyTrack && !cosignsEnabled,
    queue: release ? release.tracks.map(({ track }) => track) : [track],
    collaborators: track ? trackCollaborators : releaseCollaborators,
    displayedCollaborators: track
      ? displayedTrackCollaborators
      : displayedReleaseCollaborators,
    isReferralRewardsEnabled:
      trackIsReferralRewardsEnabled ?? releaseIsReferralRewardsEnabled ?? false,
  };
};

// returns a string of a track or release's audio file types (separated by commas)
export const getRecordFormat = ({
  track,
  release,
}: RecordPageRecord): string => {
  if (track) return formatMimeType(track.mime_type);

  const uniqueFormats = new Set<string>();

  for (const { track } of release.tracks) {
    const format = formatMimeType(track.mime_type);
    if (format) uniqueFormats.add(format);
  }

  return Array.from(uniqueFormats).join(", ");
};

// TODO — support optimized src
// returns the URL and alt text for a track or release's artwork
export const getRecordArtwork = ({
  draft,
  track,
  release,
}: RecordWithArtwork) => {
  if (draft) {
    const artworkSrc = draft.artwork_uri
      ? getArweaveUri(draft.artwork_uri)
      : "";
    return {
      artworkSrc,
      artworkAlt: `Artwork for ${draft.title} by ${draft.creator?.name}`,
      backgroundSrc: artworkSrc,
      backgroundAlt: `Background for ${draft.title} by ${draft.creator?.name}`,
    };
  }

  if (track) {
    return {
      artworkSrc:
        getArweaveUri(track.arweave_tx_id_artwork) ||
        getFilebaseUrl(track.ipfs_hash_lossy_artwork),
      artworkAlt: `Artwork for ${track.title} by ${track.artist.name}`,
    };
  }

  return {
    artworkSrc: getArweaveUri(release.artwork_uri),
    artworkAlt: `Artwork for ${release.title} by ${release.creator.name}`,
  };
};

export const getRecordTags = (record: RecordWithTags | RecordPageRecord) => {
  const tags: Tag[] = [];

  if (record.track && "tags" in record.track) {
    const trackTags = getCrTrackTags(record.track);
    if (trackTags.length) tags.push(...trackTags);
  }
  if (record.release) {
    const releaseTags = getReleaseTags(record.release);
    if (releaseTags.length) tags.push(...releaseTags);
  }
  return tags;
};

export const getRecordPath = (record: RecordWithPath) =>
  record.track ? getTrackPath(record.track) : getReleasePath(record.release);

export const getDescription = (description?: string | null) => {
  if (!description) return { description: null, truncatedDescription: null };
  return {
    description,
    truncatedDescription: shortenText(description || "", 500),
  };
};

export const getRecordDescription = (record: RecordWithDescription) =>
  getDescription(record.track?.description ?? record.release?.description);

export const getRecordCreator = (record: RecordWithCreator) =>
  record.track
    ? getTrackCreator(record.track)
    : getReleaseCreator(record.release);

export const getRecordTitle = (record: RecordWithTitle) =>
  record.track ? record.track.title : record.release.title;

export const getRecordVisibility = (record: RecordWithVisibility) =>
  record.track?.private || record.release?.is_hidden_by_artist;

// returns null for legacy tracks
export const getRecordEditPath = (record: RecordWithEditPath) => {
  if (!record.release && !record.track?.release?.[0]) return null;
  return record.release
    ? `${record.release.creator.handle}/edit/${record.release.short_url}`
    : `${record.track.artist.handle}/edit/${record.track.release[0].short_url}`;
};

export const getRecordReleaseDate = (record: RecordWithReleaseDate) =>
  record.track
    ? getTrackReleaseDate(record.track)
    : getReleaseReleaseDate(record.release);

export const getCrRecordHasuraPrice = (record: BuyableCrRecord) =>
  record.track ? record.track.price : record.release.price;

export const getRecordCollaborators = (
  record: PlayableRecord | RecordPageRecord,
) =>
  record.track && "collaborators" in record.track
    ? record.track.collaborators
    : record.release && "release_collaborators" in record.release
      ? record.release.release_collaborators
      : undefined;

export const getRecordArtistText = (record: RecordWithArtists) =>
  record.track
    ? getTrackArtistText(record.track)
    : getReleaseArtistText(record.release);
