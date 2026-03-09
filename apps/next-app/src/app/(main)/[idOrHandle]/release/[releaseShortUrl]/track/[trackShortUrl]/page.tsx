// Components
import { NotVisible } from "@/components/icons/misc/NotVisible";
import { ReferralWrapper } from "@/components/ReferralWrapper";
import { Release } from "@/components/pages/Release/Release";
import { PageBanner } from "@/components/PageBanner";
import { JsonLd } from "@/components/JsonLd";

// Utils
import {
  getCrTrackByUrl,
  getCrTrackMetadataByUrl,
  getIsViewingOwnRelease,
} from "@/utils/api/releases";
import { getReleaseArtistsString } from "@/utils/collaborators";
import { flattenPlayableTrack } from "@/utils/selectors/track";
import { setContext, captureException } from "@sentry/nextjs";
import { getCrTrackJsonLd } from "@/utils/json-ld/record";
import { getDescription } from "@/utils/selectors/record";
import { getRequestCookie } from "@/utils/api/session";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { formatDate } from "date-fns";

// Constants
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import { SITE_ICONS, SITE_NAME } from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";
import { NEXT_404 } from "@/constants/errors";

// Types
import type { Address } from "viem";

type CrTrackPageProps = {
  params: Promise<{
    idOrHandle: string;
    releaseShortUrl: string;
    trackShortUrl: string;
  }>;
};

export const generateMetadata = async (props: CrTrackPageProps) => {
  const params = await props.params;

  const { idOrHandle, releaseShortUrl, trackShortUrl } = params;

  try {
    const { track, isPrivateLink } = await getCrTrackMetadataByUrl(
      idOrHandle,
      releaseShortUrl,
      trackShortUrl,
    );

    const release = track?.release?.[0];
    const isPrivateOrScheduled =
      release && (!release.is_live || release.is_hidden_by_artist);

    if (!track || (isPrivateOrScheduled && !isPrivateLink)) {
      // track doesnt exist or user is trying to access short_url while private (i.e. NOT the private link)
      notFound();
    }

    if (!release) notFound();

    const { truncatedDescription } = getDescription(track.description);
    const { pageTitle, artworkSrc, url, title } = flattenPlayableTrack(track);

    const artistNames = getReleaseArtistsString({ track });

    // Create params object and encode as base64
    const ogParams = {
      title,
      releaseTitle: release.title,
      artist: artistNames,
      image: artworkSrc,
      width: 1100,
    };

    // Encode the params as base64
    // Note: we encode to base64 to avoid issues with passing urls as params in the meta tags
    const encodedParams = Buffer.from(JSON.stringify(ogParams)).toString(
      "base64",
    );
    const dynamicOgUrl = `${CATALOG_URL}api/og?params=${encodedParams}`;

    // private links should still have rich metadata, but with no google indexing
    return {
      title: pageTitle,
      description: truncatedDescription,
      icons: SITE_ICONS,
      openGraph: {
        siteName: SITE_NAME,
        title: pageTitle,
        description: truncatedDescription,
        url,
        images: [{ url: dynamicOgUrl }],
      },
      twitter: {
        card: "summary_large_image",
        title: pageTitle,
        description: truncatedDescription,
        images: [dynamicOgUrl],
      },
      // forbid google indexing private links
      robots: isPrivateLink
        ? {
            index: false,
            follow: false,
            googleBot: { index: false, follow: false },
          }
        : undefined,
    };
  } catch (e) {
    if (e?.toString() === NEXT_404) return notFound();
    console.error(e);
  }
};

const CrTrackPage = async (props: CrTrackPageProps) => {
  const params = await props.params;
  const { idOrHandle, releaseShortUrl, trackShortUrl } = params;

  const session = await getRequestCookie(await cookies());

  // note: releases tracks where is_live is false (scheduled)
  // will be automatically filtered out from unauthenticated queries
  // only authenticated users will be able to see their own private/scheduled releases
  try {
    const track = await getCrTrackByUrl(
      idOrHandle,
      releaseShortUrl,
      trackShortUrl,
      true,
    );

    const release = track?.release?.[0];
    if (!track || !release) notFound();

    const {
      is_hidden_by_artist,
      is_hidden_by_catalog,
      is_live,
      release_date,
      private_url,
    } = release;

    const isViewingOwnRelease = await getIsViewingOwnRelease(release, session);

    // true if the session is the track creator or collaborator
    const isViewingOwnTrack =
      track.artist.id === session?.address?.toLowerCase() ||
      track.collaborators.some(
        (c) =>
          c.collaborator_id === session?.address?.toLowerCase() &&
          c.type === Collaborator_Types_Enum.Artist,
      );

    const isPrivate = is_hidden_by_artist || is_hidden_by_catalog;
    const isScheduled = !is_live && !is_hidden_by_artist;
    const isPrivateOrScheduled = isPrivate || isScheduled;

    const isViewingOwnContent = isViewingOwnTrack || isViewingOwnRelease;
    if (
      !isViewingOwnContent &&
      isPrivateOrScheduled &&
      private_url !== releaseShortUrl
    )
      notFound();

    return (
      <>
        <JsonLd data={getCrTrackJsonLd(track)} />
        <ReferralWrapper creatorId={track.artist.id as Address}>
          <Release
            releaseShortUrl={releaseShortUrl}
            isPrivateOrScheduled={isPrivateOrScheduled}
            release={release}
            track={track}
          />
        </ReferralWrapper>
        {isPrivateOrScheduled && (
          <PageBanner
            text={
              isPrivate
                ? "This release is private"
                : `This release is scheduled for ${formatDate(release_date, "MMM d, yyyy")} at ${formatDate(release_date, "h:mmaaa")}`
            }
            icon={<NotVisible />}
          />
        )}
      </>
    );
  } catch (error) {
    if ((error as Error).toString() === NEXT_404) notFound();
    setContext("CR track page error", { releaseShortUrl, trackShortUrl });
    captureException(error);
    console.error(error);
  }
};

export default CrTrackPage;
