// Constants
import { BASE_JSON_LD } from "@/constants/metadata";
import { CATALOG_URL } from "@/constants/links";

// Utils
import { getFilebaseUrl } from "@/utils/links";

// Types
import type {
  ProfilePage,
  Person,
  Organization,
  WithContext,
  InteractionCounter,
  Action,
  EntryPoint,
} from "schema-dts";
import type { GetCoreProfileByIdOrHandleQuery } from "@/gql/types/__generated__/hasura/graphql";

export const getProfileJsonLd = (
  user: GetCoreProfileByIdOrHandleQuery["catalog_users"][number],
): WithContext<ProfilePage> => {
  const {
    id,
    name,
    handle,
    description,
    picture_uri,
    links,
    isArtist,
    is_label,
    followers,
  } = user;

  const profileUrl = `${CATALOG_URL}${handle}`;
  const avatarUrl = picture_uri ? getFilebaseUrl(picture_uri) : undefined;
  const sameAs = links?.map((link) => link.url) || [];

  // create the main entity based on user type
  const mainEntity: Person | Organization = {
    "@type": is_label ? "Organization" : isArtist ? "MusicGroup" : "Person",
    name,
    alternateName: handle,
    identifier: id,
    url: profileUrl,
    image: avatarUrl,
    description: description || undefined,
    sameAs,
    ...(isArtist && {
      knowsAbout: ["Music", "Music Production", "Music Performance"],
    }),
    ...(is_label && {
      legalName: name,
      knowsAbout: ["Music", "Music Distribution", "Music Publishing"],
    }),
  };

  // add interaction statistics (follows) if available
  if (followers?.length) {
    const interactionStatistic: InteractionCounter = {
      "@type": "InteractionCounter",
      interactionType: {
        "@type": "FollowAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: profileUrl,
        } as EntryPoint,
      } as Action,
      userInteractionCount: followers.length,
    };
    (
      mainEntity as Person & { interactionStatistic?: InteractionCounter }
    ).interactionStatistic = interactionStatistic;
  }

  return {
    ...BASE_JSON_LD,
    "@type": "ProfilePage",
    name,
    alternateName: handle,
    identifier: id,
    url: profileUrl,
    description: description || undefined,
    image: avatarUrl,
    thumbnailUrl: avatarUrl,
    mainEntity,
    sameAs,
    keywords: [isArtist ? "Musician" : is_label ? "Label" : "", name, handle],
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: CATALOG_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name,
          item: profileUrl,
        },
      ],
    },
  };
};
