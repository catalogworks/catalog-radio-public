// Components
import { NotVisible } from "@/components/icons/misc/NotVisible";
import { Release } from "@/components/pages/Release/Release";
import { PageBanner } from "@/components/PageBanner";

// Utils
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getUserById } from "@/utils/api/users";
import { getRequestCookie } from "@/utils/api/session";
import { getPreview } from "@/utils/preview";

// Types
import type { Releases } from "@/gql/types/__generated__/hasura/graphql";

type PreviewTrackPageProps = {
  params: Promise<{ trackShortUrl: string }>;
  searchParams: Promise<{ hash: string }>;
};

const PreviewTrackPage = async (props: PreviewTrackPageProps) => {
  const searchParams = await props.searchParams;
  const { hash } = searchParams;

  const params = await props.params;
  const { trackShortUrl } = params;

  const session = await getRequestCookie(await cookies());
  if (!session?.address) notFound();

  const user = await getUserById(session.address);
  if (!user) notFound();

  const releaseData = await getPreview(hash);
  if (!releaseData) notFound();
  const { release } = releaseData as { release: Releases };

  const track = release.tracks.find(
    ({ track }) => track.short_url === trackShortUrl,
  )?.track;
  const releaseWithPreviewTrack = { ...release, tracks: [{ track }] };

  return (
    <>
      <Release
        isPrivateOrScheduled={false}
        release={releaseWithPreviewTrack as Releases}
        track={track}
      />
      <PageBanner
        text="This is a preview of your release"
        icon={<NotVisible />}
      />
    </>
  );
};
export default PreviewTrackPage;
