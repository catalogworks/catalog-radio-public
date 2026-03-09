// Utils
import { formatSoundBarTime, formatUsd } from "@/utils/strings";
import { formatAsTimestamptz, formatTimestamp } from "../date";
import { getDisplayedCollaborators } from "../collaborators";
import { getShowCreator } from "./track";
import { getArweaveUri, getFilebaseUrl } from "../links";

// Constants
import { CATALOG_URL } from "@/constants/links";

// Types
import type {
  BuyableRelease,
  DashboardArchivedTrack,
  DashboardItem,
  DashboardRelease,
  DashboardCrTrack,
  DashboardTrack,
  FlattenedPlayableRelease,
  PlayableRelease,
  ReleaseWithArtists,
  ReleaseWithCreator,
  ReleaseWithPath,
  ReleaseWithReleaseDate,
  ReleaseWithTags,
  ReleaseWithTrackDurations,
  HomePageCatalogSelectsRelease,
  ReleaseMetadata,
  ReleasePageRelease,
} from "@/types/selectors";
import type { Address } from "viem";
import { RELEASE_TYPE } from "@/constants/release";

export const flattenPlayableRelease = (
  release: PlayableRelease,
): FlattenedPlayableRelease => {
  const title = release.title;
  const shortUrl = release.short_url;
  const creator = {
    ...release.creator,
    id: release.creator.id as Address,
    isLabel: release.creator.is_label ?? false,
  };
  const path = getReleasePath(release);
  const duration = getReleaseDuration(release);
  const releaseTracks = release.tracks || [];
  const tracks = releaseTracks.map(({ track }) => track);
  const displayedCollaborators = getDisplayedCollaborators({ release });
  const showCreator = getShowCreator(
    creator.isLabel,
    displayedCollaborators?.length,
    release.type as RELEASE_TYPE,
  );
  const numTracks =
    (release as HomePageCatalogSelectsRelease).tracks_aggregate?.aggregate
      ?.count || tracks.length;

  return {
    id: release.id,
    title,
    pageTitle: constructReleasePageTitle(release),
    showCreator,
    artworkSrc: getArweaveUri(release.artwork_uri),
    artworkAlt: `Artwork for ${title} by ${creator.name}`,
    backgroundSrc: (release as ReleasePageRelease).background_uri
      ? getFilebaseUrl((release as ReleasePageRelease).background_uri)
      : getArweaveUri(release.artwork_uri),
    backgroundAlt: `Background for ${title} by ${creator.name}`,
    type: release.type,
    shortUrl,
    url: CATALOG_URL + path,
    path,
    dynamicPath: getDynamicReleasePath(release),
    numTracks,
    price: release && "price" in release ? release.price : undefined,
    duration,
    isReferralRewardsEnabled:
      (release as ReleasePageRelease).creator.cr_contracts?.[0]?.crc?.[0]
        ?.is_referral_reward_enabled ?? false,
    formattedDuration: formatSoundBarTime(duration),
    isPlayable: release.tracks.some(({ track }) => track.is_playable),
    contractAddress: release.contract_address as Address,
    creator,
    collaborators: release.release_collaborators.map((c) => ({
      ...c,
      collaborator_id: c.collaborator_id as Address,
      user: { ...c.user, id: c.user.id as Address },
    })),
    displayedCollaborators,
    releaseTracks,
    tracks,
  };
};

export const flattenReleaseMetadata = (release: ReleaseMetadata) => {
  const path = getReleasePath(release);

  const creator = {
    ...release.creator,
    id: release.creator.id as Address,
    isLabel: release.creator.is_label ?? false,
  };

  const { title } = release;
  return {
    id: release.id,
    title: title,
    creator,
    url: CATALOG_URL + path,
    numTracks: release.tracks_aggregate.aggregate?.count || 0,
    artworkSrc: getArweaveUri(release.artwork_uri),
    pageTitle: constructReleasePageTitle(release),
    displayedCollaborators: getDisplayedCollaborators({ release }),
    type: release.type,
  };
};

const constructReleasePageTitle = (
  release: PlayableRelease | ReleaseMetadata,
) => {
  return `${getReleaseArtistText(release)} - ${release.title}`;
};

export const extractTracksWithSalesFromReleases = (
  releases: DashboardRelease[],
  userId: Address,
): DashboardCrTrack[] => {
  const tracksWithSales: DashboardCrTrack[] = []; // release tracks
  for (const { tracks } of releases) {
    const notSingleRelease = tracks.length > 1;
    if (notSingleRelease) {
      for (const { track } of tracks) {
        if (
          track.artist.id !== userId.toLowerCase() &&
          !track.collaborators.some(
            (x) => x.collaborator_id === userId.toLowerCase(),
          )
        ) {
          // user is not a part of this track (most likely a collaborator on another track in this release)
          continue;
        }
        const purchasedTrack =
          track.cr_token?.[0]?.total_value_received_by_artist > 0;
        // @ts-expect-error — we know this track has a release on it
        purchasedTrack && tracksWithSales.push(track);
      }
    }
  }
  return tracksWithSales;
};

export const getArchivedTracksWithSales = (tracks: DashboardArchivedTrack[]) =>
  tracks.filter(
    (t) =>
      t.cr_album_archived || t.cr_token?.[0]?.total_value_received_by_artist,
  );

const getValueReceivedFromCrAlbum = (item: DashboardItem): number => {
  // sum value across all historical album_ids for a given release
  if ("release_album_ids" in item) {
    return item.release_album_ids.reduce(
      (acc, { cr_album }) =>
        acc + (cr_album?.[0]?.total_value_received_by_artist ?? 0),
      0,
    );
  }
  return 0;
};

export const getValueReceived = (item: DashboardItem): number => {
  if ("cr_token" in item) {
    const crTokenValue =
      item.cr_token?.[0]?.total_value_received_by_artist ?? 0;
    if (item.cr_album_archived?.[0]) {
      return (
        crTokenValue + item.cr_album_archived[0].total_value_received_by_artist
      );
    }
    return crTokenValue;
  }
  if ("release_album_ids" in item) {
    const crAlbumValue = getValueReceivedFromCrAlbum(item);
    if (item.tracks.length === 1) {
      // if a release is of type SINGLE we need to get the value from the cr_token
      return (
        crAlbumValue +
        (item.tracks[0].track.cr_token?.[0]?.total_value_received_by_artist ??
          0)
      );
    }

    // sum value across all historical album_ids for a given release
    return crAlbumValue;
  }
  return 0;
};

export const sortByCreatedAt = (items: DashboardItem[]) => {
  return items.sort((a, b) => {
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
};

export const sortByValueReceived = (items: DashboardItem[]) => {
  return items.sort((a, b) => {
    const aValue = getValueReceived(a);
    const bValue = getValueReceived(b);

    // Sort in descending order (highest value first)
    return bValue - aValue;
  });
};

const getNumPurchasesForCrTrack = (track: DashboardTrack) =>
  track.cr_token?.[0]?.total_purchased ?? 0;

const getNumAlbumPurchases = (album: DashboardRelease) =>
  album.release_album_ids?.reduce(
    (acc, album) => album.cr_album[0]?.total_purchased + acc,
    0,
  ) ?? 0;

export const getTotalPurchases = (
  releases: DashboardRelease[],
  archivedTracks: DashboardArchivedTrack[],
) => {
  const totalPurchases = releases.reduce((acc, release) => {
    const albumPurchases = getNumAlbumPurchases(release);
    const trackPurchases = release.tracks.reduce((acc, { track }) => {
      const trackPurchases = getNumPurchasesForCrTrack(
        track as DashboardCrTrack, // ? this casting shouldn't be needed, but idk why there's TS warnings w/o it
      );
      return acc + trackPurchases;
    }, 0);
    return acc + albumPurchases + trackPurchases;
  }, 0);
  const totalArchivedPurchases = archivedTracks.reduce(
    (acc, track) => acc + getNumPurchasesForCrTrack(track),
    0,
  );
  return totalPurchases + totalArchivedPurchases;
};

export const getReleaseTags = (release: ReleaseWithTags) =>
  release.tags.map(({ tag }) => tag);

export const getReleasePath = (release: ReleaseWithPath) =>
  getDynamicReleasePath(release)(release.short_url);

export const getDynamicReleasePath =
  (release: ReleaseWithPath) => (shortUrl: string) =>
    `${release.creator.handle}/release/${shortUrl}`;

const getReleaseDuration = (release: ReleaseWithTrackDurations): number =>
  release.tracks.reduce((acc, { track }) => acc + track.duration, 0);

export const getReleaseCreator = (release: ReleaseWithCreator) => ({
  ...release.creator,
  id: release.creator.id as Address,
});

export const getReleaseReleaseDate = (release: ReleaseWithReleaseDate) => {
  const releasedAtTimestamp =
    release.release_date ?? formatAsTimestamptz(new Date());
  return {
    releasedAtTimestamp,
    formattedReleaseDate: formatTimestamp(releasedAtTimestamp),
  };
};

export const getReleasePrice = ({ price }: BuyableRelease) => ({
  price,
  formattedPrice: formatUsd(price),
});

export const getReleasePurchaseDetails = (release: BuyableRelease) => ({
  albumId: release.album_id,
  hasPendingEdits: !release.album_mint_configurations?.[0]?.transaction_id,
});

export const getReleaseArtistText = (release: ReleaseWithArtists) => {
  const { creator, type } = release;

  const isCompilation = type === RELEASE_TYPE.COMPILATION;
  if (isCompilation) {
    return creator.name;
  }
  const { name, is_label } = creator;
  const displayedCollaborators = getDisplayedCollaborators({ release });

  const collaboratorsText = displayedCollaborators
    .map(({ user }) => user.name)
    .join(", ");

  return is_label
    ? collaboratorsText
    : `${name}${collaboratorsText ? `, ${collaboratorsText}` : ""}`;
};
