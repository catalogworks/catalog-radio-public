// Components
import { NotVisible } from "@/components/icons/misc/NotVisible";
import { ReferralWrapper } from "@/components/ReferralWrapper";
import { Release } from "@/components/pages/Release/Release";
import { PageBanner } from "@/components/PageBanner";
import { JsonLd } from "@/components/JsonLd";

// Utils
import {
  getLocalReleasePurchasesInRedis,
  getLocalTrackPurchasesInRedis,
} from "@/utils/localPurchases";
import {
  getIsViewingOwnRelease,
  getReleaseByUrl,
  getReleaseMetadataByUrl,
} from "@/utils/api/releases";
import { getReleaseArtistsStringFromMetadata } from "@/utils/collaborators";
import { flattenReleaseMetadata } from "@/utils/selectors/release";
import { setContext, captureException } from "@sentry/nextjs";
import { getReleaseJsonLd } from "@/utils/json-ld/record";
import { getDescription } from "@/utils/selectors/record";
import { getRequestCookie } from "@/utils/api/session";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { formatDate } from "date-fns";

// Constants
import { SITE_ICONS, SITE_NAME } from "@/constants/metadata";
import { RELEASE_TYPE } from "@/constants/release";
import { NEXT_404 } from "@/constants/errors";
import { CATALOG_URL } from "@/constants/links";

// Types
import type { Address } from "viem";

type ReleasePageProps = {
  params: Promise<{
    idOrHandle: string;
    releaseShortUrl: string;
  }>;
};

export const generateMetadata = async (props: ReleasePageProps) => {
  const params = await props.params;
  const { idOrHandle, releaseShortUrl } = params;

  try {
    const session = await getRequestCookie(await cookies());
    const { release, isPrivateLink } = await getReleaseMetadataByUrl(
      idOrHandle,
      releaseShortUrl,
    );

    const isViewingOwnRelease = await getIsViewingOwnRelease(release, session);

    const isPrivateOrScheduled =
      release && (!release.is_live || release.is_hidden_by_artist);
    if (
      !release ||
      (isPrivateOrScheduled && !isPrivateLink && !isViewingOwnRelease)
    ) {
      // release doesnt exist or user is trying to access short_url while private (i.e. NOT the private link)
      notFound();
    }

    const { truncatedDescription } = getDescription(release.description);
    const { title, pageTitle, artworkSrc, url, numTracks } =
      flattenReleaseMetadata(release);

    // Get artist name from release
    const artistNames = getReleaseArtistsStringFromMetadata(release);

    // Create params object and encode as base64
    const ogParams = {
      title,
      artist: artistNames,
      image: artworkSrc,
      releaseType: release.type,
      trackCount: numTracks,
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
        title: pageTitle,
        siteName: SITE_NAME,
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
  } catch (error) {
    if (error?.toString() === NEXT_404) return notFound();
    console.error(error);
  }
};

const ReleasePage = async (props: ReleasePageProps) => {
  const params = await props.params;
  const { idOrHandle, releaseShortUrl } = params;

  // releases hidden by catalog/artist or where is_live is false (scheduled)
  // will be automatically filtered out from unauthenticated queries
  // only authenticated users will be able to see their own private/scheduled releases
  try {
    const session = await getRequestCookie(await cookies());

    const release = await getReleaseByUrl(
      idOrHandle,
      releaseShortUrl,
      true, // use the adminSecret
    );

    if (!release) notFound();

    const { is_hidden_by_artist, is_hidden_by_catalog, is_live, private_url } =
      release;

    const isViewingOwnRelease = await getIsViewingOwnRelease(release, session);

    const isPrivate = is_hidden_by_artist || is_hidden_by_catalog;
    const isScheduled = !is_live && !is_hidden_by_artist;
    const isPrivateOrScheduled = isPrivate || isScheduled;

    if (
      !isViewingOwnRelease &&
      isPrivateOrScheduled &&
      private_url !== releaseShortUrl
    ) {
      notFound();
    }

    const userId = session?.address?.toLowerCase() as Address | undefined;
    const locallyPurchasedCRTracks = !userId
      ? []
      : await getLocalTrackPurchasesInRedis(userId);

    const locallyPurchasedCRReleases = !userId
      ? []
      : await getLocalReleasePurchasesInRedis(userId);

    const isRecentSupporter =
      release.type === RELEASE_TYPE.SINGLE
        ? locallyPurchasedCRTracks.some(
            (trackId) => release.tracks[0].track.id === trackId,
          )
        : locallyPurchasedCRReleases.some(
            (releaseId) => release.id === releaseId,
          );
    const recentSupporter = isRecentSupporter ? userId : undefined;

    return (
      <>
        <JsonLd data={getReleaseJsonLd(release)} />
        {isPrivateOrScheduled && (
          <PageBanner
            text={
              isPrivate
                ? "This release is private"
                : `This release is scheduled for ${formatDate(release.release_date, "MMM d, yyyy")} at ${formatDate(release.release_date, "h:mmaaa")}`
            }
            icon={<NotVisible />}
          />
        )}
        <ReferralWrapper creatorId={release.creator.id as Address}>
          <Release
            release={release}
            recentSupporter={recentSupporter}
            isPrivateOrScheduled={isPrivateOrScheduled}
            releaseShortUrl={releaseShortUrl}
          />
        </ReferralWrapper>
      </>
    );
  } catch (error) {
    if (error?.toString() === NEXT_404) notFound();

    setContext("Release page error", { idOrHandle, releaseShortUrl });
    captureException(error);
    throw error;
  }
};

export default ReleasePage;
