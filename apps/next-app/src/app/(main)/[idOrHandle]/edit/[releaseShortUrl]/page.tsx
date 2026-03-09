// Components
import UploadForm from "@/components/pages/Upload/UploadForm";

// Utils
import {
  fetchAndConstructCollaborators,
  fetchAndConstructDraftCollaborators,
} from "@/utils/api/collaborators";
import { fetchSplitUsers, getSplitMetadata } from "@/utils/api/splits";
import { getDraftReleaseByUrl, getReleaseByUrl } from "@/utils/api/releases";
import { getUserById, getUserEmailsByIds } from "@/utils/api/users";
import { setContext, captureException } from "@sentry/nextjs";
import { getServerSession } from "@/utils/api/session";
import { notFound } from "next/navigation";

// Types
import type { CollaboratorsStore } from "@/types/collaborators";

// Constants
import { NEXT_404 } from "@/constants/errors";

// Types
import type {
  ReleasePageDraftRelease,
  ReleasePageRelease,
} from "@/types/selectors";

type EditReleasePageProps = {
  params: Promise<{
    idOrHandle: string;
    releaseShortUrl: string;
  }>;
  searchParams: Promise<{
    draft: boolean;
  }>;
};

export const maxDuration = 60; // max duration for uploadRelease server action

const EditReleasePage = async (props: EditReleasePageProps) => {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { draft } = searchParams;
  const { idOrHandle, releaseShortUrl } = params;

  try {
    const session = await getServerSession();
    if (!session?.address || !session.jwt) notFound();

    const { address, jwt } = session;
    const user = await getUserById(address);

    if (!user) notFound();

    const userEmails = await getUserEmailsByIds([address]);
    const email = userEmails[0]?.email || undefined;

    const release = draft
      ? await getDraftReleaseByUrl(idOrHandle, releaseShortUrl, true)
      : await getReleaseByUrl(idOrHandle, releaseShortUrl, true);

    if (!release || release.creator?.id !== address.toLowerCase()) {
      notFound();
    }

    const collaboratorsStore: CollaboratorsStore = {
      getSplitMetadata,
      fetchSplitUsers,
    };

    const releaseWithCollaborators = draft
      ? await fetchAndConstructDraftCollaborators(
          release as ReleasePageDraftRelease,
        )
      : await fetchAndConstructCollaborators(
          release as ReleasePageRelease,
          user,
          jwt,
          collaboratorsStore,
        );

    return (
      <UploadForm
        email={email}
        idOrHandle={user.handle || user.id}
        creatorName={user.name}
        creatorHandle={user.handle}
        isLabel={user.is_label}
        release={releaseWithCollaborators}
        isDraft={draft}
      />
    );
  } catch (error) {
    if (error?.toString() === NEXT_404) notFound();
    setContext("Edit release page error", { idOrHandle, releaseShortUrl });
    captureException(error);
    console.error(error);
    // TODO: add custom error message if query fails
    return <div className="text-destructive">Something went wrong</div>;
  }
};

export default EditReleasePage;
