// Components
import { Suspense } from "react";
import { ReferralWrapper } from "@/components/ReferralWrapper";
import {
  GridContentSkeleton,
  ProfileSkeleton,
} from "./_profile/ProfileSkeleton";
import { ProfileContainer } from "./_profile/ProfileContainer";
import { CollectionTab } from "./_profile/Grid/CollectionsTab";
import { ReleasesTab } from "./_profile/Grid/ReleasesTab";
import { AppearsOnTab } from "./_profile/Grid/AppearsOnTab";
import { ArtistsTab } from "./_profile/Grid/ArtistsTab";
import { JsonLd } from "@/components/JsonLd";

// Utils
import {
  getCoreProfileByIdOrHandle,
  getUserInfoByIdOrHandle,
} from "@/utils/api/profiles";
import { getProfileJsonLd } from "@/utils/json-ld/profile";
import { getServerSession } from "@/utils/api/session";
import { notFound } from "next/navigation";
import { getTab } from "@/utils/profile";
import { getUserEmailSubscribesTo } from "@/utils/api/users";

// Constants
import { SITE_ICONS, SITE_NAME } from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";
import { NEXT_404 } from "@/constants/errors";
import { ProfileNavigationTabs } from "@/types/profile";
const { COLLECTION, APPEARS_ON, RELEASES } = ProfileNavigationTabs;

// Types
import type { Address } from "viem";

type PageProps = {
  params: Promise<{ idOrHandle: Address | string }>;
  searchParams: Promise<{ tab: ProfileNavigationTabs }>;
};

export const generateMetadata = async (props: PageProps) => {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { idOrHandle } = params;
  const { tab } = searchParams;

  try {
    const profile = await getUserInfoByIdOrHandle(idOrHandle);
    if (!profile) notFound();

    const { picture_uri, background_uri, name, handle } = profile;
    const title = `${name} on Catalog`;
    const ogImage = picture_uri ? picture_uri : "";
    const backgroundImage = background_uri ? background_uri : ogImage;
    const description = `@${handle}'s ${
      tab === COLLECTION ? "collection" : "releases"
    } on Catalog`;

    // Create params object and encode as base64
    const ogParams = {
      artist: name,
      handle: `@${handle}`,
      image: ogImage,
      background: backgroundImage,
      width: 1100,
    };

    // Encode the params as base64
    // Note: we encode to base64 to avoid issues with passing urls as params in the meta tags
    const encodedParams = Buffer.from(JSON.stringify(ogParams)).toString(
      "base64",
    );

    // TODO - handle case where no profile picture is set. For now just return no og image
    const dynamicOgUrl = picture_uri
      ? `${CATALOG_URL}api/og?params=${encodedParams}`
      : "";

    return {
      title,
      description,
      icons: SITE_ICONS,
      openGraph: {
        siteName: SITE_NAME,
        title,
        description,
        url: `${CATALOG_URL}${handle}`,
        images: [{ url: dynamicOgUrl }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [dynamicOgUrl],
      },
    };
  } catch (e) {
    if (e?.toString() === NEXT_404) notFound();
    console.error(e);
  }
};

const ProfileContent = async ({
  idOrHandle,
  searchParams,
}: {
  idOrHandle: Address | string;
  searchParams: Promise<{ tab?: ProfileNavigationTabs }>;
}) => {
  const session = await getServerSession();
  const visitorId = session?.address?.toLowerCase() as Address | undefined;

  const res = await getCoreProfileByIdOrHandle(idOrHandle, visitorId);
  if (!res) notFound();

  const { user } = res;
  if (!user) notFound();

  // TODO - parallelize with previous query (need to modify query to match against handle as well)
  const isSubscribed = !(user.is_label || user.isArtist)
    ? true // we consider a non-creator account to be already "subscribed" (to prevent showing them the "Join mailing list" button)
    : visitorId
      ? ((
          await getUserEmailSubscribesTo(
            visitorId,
            user.id,
            session.jwt as string,
          )
        ).result ?? false)
      : false;

  const { showAppearsOn, showArtists, labels } = res;
  const { isArtist, is_label } = user;
  const showArtistsTab = showArtists && is_label;
  const isArtistOrLabel = isArtist || is_label;
  const tab = getTab(await searchParams, isArtistOrLabel, res.hasReleases);
  const userId = user.id as Address;
  const isOwner = visitorId === user.id;

  const isLabelViewingArtistInRoster =
    (session?.isLabel && labels?.some((x) => x.id === visitorId)) ?? false;

  return (
    <>
      <JsonLd data={getProfileJsonLd(user)} />
      <ReferralWrapper creatorId={user.id}>
        <ProfileContainer
          isSubscribed={Boolean(isSubscribed)}
          isOwner={isOwner}
          isLabelViewingArtistInRoster={isLabelViewingArtistInRoster}
          showAppearsOn={showAppearsOn}
          showArtistsTab={showArtistsTab}
          isArtistOrLabel={isArtistOrLabel}
          user={user}
          hasReleases={res.hasReleases}
        >
          <Suspense key={tab} fallback={<GridContentSkeleton />}>
            {tab === RELEASES ? (
              <ReleasesTab user={user} isOwner={isOwner} />
            ) : tab === APPEARS_ON ? (
              <AppearsOnTab user={user} userId={userId} />
            ) : tab === COLLECTION ? (
              <CollectionTab user={user} userId={userId} isOwner={isOwner} />
            ) : (
              <ArtistsTab userId={userId} />
            )}
          </Suspense>
        </ProfileContainer>
      </ReferralWrapper>
    </>
  );
};

const ProfilePage = async (props: PageProps) => {
  const params = await props.params;
  const { idOrHandle } = params;
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent
        searchParams={props.searchParams}
        idOrHandle={idOrHandle}
      />
    </Suspense>
  );
};

export default ProfilePage;
