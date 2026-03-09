// Utils
import {
  flattenPlayableTrack,
  getLegacyTrackReleaseDate,
} from "../selectors/track";
import { flattenPlayableRelease } from "../selectors/release";
import { getDescription } from "../selectors/record";

// Constants
import { ORGANIZATION, WEBSITE } from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";
import { RELEASE_TYPE } from "@/constants/release";
const { SINGLE, EP, ALBUM, COMPILATION } = RELEASE_TYPE;

// Types
import type {
  RecordPageCrTrack,
  RecordPageTrack,
  RecordPageRelease,
  RecordPageLegacyTrack,
} from "@/types/selectors";
import type {
  WithContext,
  MusicAlbum,
  MusicRecording,
  Offer,
  MusicGroup,
  BreadcrumbList,
  WebPage,
} from "schema-dts";

const formatIso8601Duration = (duration: number) =>
  `PT${Math.floor(duration / 60)}M${duration % 60}S`;

const getTrackSchema = (
  track: RecordPageTrack,
  releaseUrl: string,
  creatorName: string,
  creatorHandle: string,
): MusicRecording => {
  const baseArtist: MusicGroup = {
    "@type": "MusicGroup",
    name: creatorName,
    url: `${CATALOG_URL}${creatorHandle}`,
  };
  const collaboratorArtists: MusicGroup[] =
    "collaborators" in track
      ? track.collaborators
          .filter(({ user }) => user?.name && user?.handle)
          .map(({ user }) => ({
            "@type": "MusicGroup",
            name: user.name || user.id,
            url: `${CATALOG_URL}${user.handle || user.id}`,
          }))
      : [];

  return {
    "@type": "MusicRecording",
    name: track.title,
    url: `${releaseUrl}/track/${track.short_url}`,
    duration: formatIso8601Duration(track.duration),
    byArtist: [baseArtist, ...collaboratorArtists],
  };
};

const getBreadcrumbList = (
  items: { name: string; url: string }[],
): WithContext<BreadcrumbList> => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(({ name, url }, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: url,
  })),
});

export const getReleaseJsonLd = (
  release: RecordPageRelease,
): WithContext<WebPage> => {
  const { truncatedDescription } = getDescription(release.description);
  const {
    title,
    artworkSrc,
    creator,
    shortUrl,
    price,
    type,
    tracks,
    collaborators,
    numTracks,
  } = flattenPlayableRelease(release);

  const creatorUrl = `${CATALOG_URL}${creator.handle}`;
  const releaseUrl = `${creatorUrl}/release/${shortUrl}`;

  const baseArtist: MusicGroup = {
    "@type": "MusicGroup",
    name: creator.name,
    url: creatorUrl,
  };

  const collaboratorArtists: MusicGroup[] = collaborators
    .filter(({ user }) => user?.name && user?.handle)
    .map(({ user: { name, handle } }) => ({
      "@type": "MusicGroup",
      name,
      url: `${CATALOG_URL}${handle}`,
    }));

  const byArtist = [baseArtist, ...collaboratorArtists];

  const commonSchema = {
    "@context": "https://schema.org" as const,
    identifier: release.id,
    name: title,
    url: releaseUrl,
    image: artworkSrc,
    description: truncatedDescription || undefined,
    datePublished: release.release_date,
    genre: release.release_genre?.name,
    isAccessibleForFree: !price,
    offers: {
      "@type": "Offer",
      url: releaseUrl,
      price,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    } as Offer,
  };

  const trackSchemas = tracks.map((track) =>
    getTrackSchema(
      track as RecordPageTrack, // flattenPlayableRelease() returns tracks as PlayableTrack[], despite having more properties
      releaseUrl,
      creator.name,
      creator.handle,
    ),
  );

  const breadcrumb = getBreadcrumbList([
    { name: "Catalog", url: CATALOG_URL },
    { name: creator.name, url: creatorUrl },
    { name: title, url: releaseUrl },
  ]);

  let music: WithContext<MusicAlbum>;

  if (type === ALBUM || type === COMPILATION) {
    music = {
      ...commonSchema,
      "@type": "MusicAlbum",
      albumReleaseType: "https://schema.org/AlbumRelease",
      track: trackSchemas,
      byArtist,
      numTracks,
    } as WithContext<MusicAlbum>;
  } else if (type === EP) {
    music = {
      ...commonSchema,
      "@type": "MusicAlbum",
      albumReleaseType: "https://schema.org/EPRelease",
      byArtist,
      track: trackSchemas,
      numTracks,
    } as WithContext<MusicAlbum>;
  } else if (type === SINGLE) {
    music = {
      ...commonSchema,
      "@type": "MusicAlbum",
      albumReleaseType: "https://schema.org/SingleRelease",
      track: trackSchemas[0], // singles have one track
      byArtist,
    } as WithContext<MusicAlbum>;
  } else {
    throw new Error("Invalid release type");
  }

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description: truncatedDescription || undefined,
    url: releaseUrl,
    image: artworkSrc,
    thumbnailUrl: artworkSrc,
    breadcrumb,
    mainEntity: music,
    publisher: ORGANIZATION,
    isPartOf: WEBSITE,
  };
};

export const getLegacyTrackJsonLd = (
  track: RecordPageLegacyTrack,
): WithContext<WebPage> => {
  const releaseDate = getLegacyTrackReleaseDate(track);
  const { truncatedDescription } = getDescription(track.description);
  const { title, artworkSrc, audioSrc, duration, url, creator } =
    flattenPlayableTrack(track);

  const creatorUrl = `${CATALOG_URL}${creator.handle}`;

  const music = {
    "@type": "MusicRecording",
    identifier: track.id,
    name: title,
    description: truncatedDescription || undefined,
    datePublished: releaseDate,
    duration: formatIso8601Duration(duration),
    thumbnailUrl: artworkSrc,
    image: artworkSrc,
    byArtist: {
      "@type": "MusicGroup",
      name: creator.name,
      url: creatorUrl,
    },
    audio: {
      "@type": "AudioObject",
      contentUrl: audioSrc,
      encodingFormat: track.mime_type,
    },
    url,
  } as WithContext<MusicRecording>;

  const breadcrumb = getBreadcrumbList([
    { name: "Catalog", url: CATALOG_URL },
    { name: creator.name, url: creatorUrl },
    { name: title, url },
  ]);

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description: truncatedDescription || undefined,
    url,
    image: artworkSrc,
    thumbnailUrl: artworkSrc,
    breadcrumb,
    mainEntity: music,
    publisher: ORGANIZATION,
    isPartOf: WEBSITE,
  };
};

export const getCrTrackJsonLd = (
  track: RecordPageCrTrack,
): WithContext<WebPage> => {
  if (!track.release?.[0]) {
    throw new Error("No release found in RecordPageCrTrack");
  }

  const { truncatedDescription } = getDescription(track.description);
  const {
    title,
    artworkSrc,
    audioSrc,
    duration,
    url: trackUrl,
    creator,
    collaborators: trackCollaborators,
  } = flattenPlayableTrack(track);

  const release = track.release[0];

  const {
    title: releaseTitle,
    url: releaseUrl,
    collaborators: releaseCollaborators,
  } = flattenPlayableRelease(release);

  const creatorUrl = `${CATALOG_URL}${creator.handle}`;
  const genre = release.release_genre?.name;

  const baseArtist: MusicGroup = {
    "@type": "MusicGroup",
    name: creator.name,
    url: creatorUrl,
  };

  const trackCollaboratorArtists: MusicGroup[] = trackCollaborators
    .filter(({ user }) => user?.name && user?.handle)
    .map(({ user }) => ({
      "@type": "MusicGroup",
      name: user.name,
      url: `${CATALOG_URL}${user.handle}`,
    }));

  const releaseCollaboratorArtists: MusicGroup[] = releaseCollaborators
    .filter(({ user }) => user?.name && user?.handle)
    .map(({ user: { name, handle } }) => ({
      "@type": "MusicGroup",
      name,
      url: `${CATALOG_URL}${handle}`,
    }));

  const music = {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    identifier: track.id,
    name: title,
    image: artworkSrc,
    thumbnailUrl: artworkSrc,
    url: trackUrl,
    byArtist: [baseArtist, ...trackCollaboratorArtists],
    duration: formatIso8601Duration(duration),
    genre,
    datePublished: track.release_date,
    isPartOf: {
      "@type": "MusicAlbum",
      name: releaseTitle,
      url: releaseUrl,
      datePublished: release.release_date,
      genre,
      byArtist: [baseArtist, ...releaseCollaboratorArtists],
    },
    audio: {
      "@type": "AudioObject",
      contentUrl: audioSrc,
      encodingFormat: track.mime_type,
    },
  } as WithContext<MusicRecording>;

  const breadcrumb = getBreadcrumbList([
    { name: "Catalog", url: CATALOG_URL },
    { name: creator.name, url: creatorUrl },
    { name: releaseTitle, url: releaseUrl },
    { name: title, url: trackUrl },
  ]);

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description: truncatedDescription || undefined,
    url: trackUrl,
    image: artworkSrc,
    thumbnailUrl: artworkSrc,
    breadcrumb,
    mainEntity: music,
    publisher: ORGANIZATION,
    isPartOf: WEBSITE,
  };
};
