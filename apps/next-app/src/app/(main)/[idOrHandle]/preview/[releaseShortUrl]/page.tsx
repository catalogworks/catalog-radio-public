// Components
import { NotVisible } from "@/components/icons/misc/NotVisible";
import { Release } from "@/components/pages/Release/Release";
import { PageBanner } from "@/components/PageBanner";

// Utils
import { notFound } from "next/navigation";
import { getUserById } from "@/utils/api/users";
import { getServerSession } from "@/utils/api/session";
import { getPreview } from "@/utils/preview";

// Types
import type { ReleasePageRelease } from "@/types/selectors";

type PreviewReleasePageProps = { searchParams: Promise<{ hash: string }> };

const PreviewReleasePage = async (props: PreviewReleasePageProps) => {
  const searchParams = await props.searchParams;

  const { hash } = searchParams;

  const session = await getServerSession();
  if (!session?.address) notFound();

  const user = await getUserById(session.address);
  if (!user) notFound();

  const releaseData = await getPreview(hash);
  if (!releaseData) notFound();

  const { release } = releaseData as { release: ReleasePageRelease }; // ! potentially unsafe cast
  if (release?.creator.id !== user.id) notFound();

  return (
    <>
      <Release isPrivateOrScheduled={false} release={release} />
      <PageBanner
        text="This is a preview of your release"
        icon={<NotVisible />}
      />
    </>
  );
};
export default PreviewReleasePage;
