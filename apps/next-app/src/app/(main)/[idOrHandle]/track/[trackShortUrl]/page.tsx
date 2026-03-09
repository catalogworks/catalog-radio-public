// Components
import { Release } from "@/components/pages/Release/Release";
import { JsonLd } from "@/components/JsonLd";

// Utils
import { flattenPlayableTrack } from "@/utils/selectors/track";
import { getLegacyTrackJsonLd } from "@/utils/json-ld/record";
import { getDescription } from "@/utils/selectors/record";
import { getLegacyTrackByUrl } from "@/utils/api/tracks";
import { notFound } from "next/navigation";

// Constants
import { SITE_ICONS, SITE_NAME } from "@/constants/metadata";
import { NEXT_404 } from "@/constants/errors";

type LegacyTrackPageProps = {
  params: Promise<{
    idOrHandle: string;
    trackShortUrl: string;
  }>;
};

export const generateMetadata = async (props: LegacyTrackPageProps) => {
  const params = await props.params;
  const { idOrHandle, trackShortUrl } = params;

  try {
    const track = await getLegacyTrackByUrl({ idOrHandle, trackShortUrl });
    if (!track) notFound();

    const { truncatedDescription } = getDescription(track.description);
    const { pageTitle, artworkSrc, url } = flattenPlayableTrack(track);

    return {
      title: pageTitle,
      truncatedDescription,
      icons: SITE_ICONS,
      openGraph: {
        siteName: SITE_NAME,
        pageTitle,
        truncatedDescription,
        url,
        images: [{ url: artworkSrc }],
      },
    };
  } catch (e) {
    if (e?.toString() === NEXT_404) notFound();
    console.error(e);
  }
};

const LegacyTrackPage = async (props: LegacyTrackPageProps) => {
  const params = await props.params;
  const { idOrHandle, trackShortUrl } = params;
  const track = await getLegacyTrackByUrl({ idOrHandle, trackShortUrl });
  if (!track) notFound();
  return (
    <>
      <JsonLd data={getLegacyTrackJsonLd(track)} />
      <Release isPrivateOrScheduled={false} track={track} />
    </>
  );
};

export default LegacyTrackPage;
