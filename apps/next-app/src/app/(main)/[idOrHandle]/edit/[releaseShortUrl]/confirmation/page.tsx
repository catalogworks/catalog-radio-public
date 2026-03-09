// Components
import UploadConfirmation from "@/components/pages/Upload/UploadConfirmation/UploadConfirmation";

// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { getRequestCookie } from "@/utils/api/session";
import { getUserById } from "@/utils/api/users";
import { getReleaseConfirmation } from "@/utils/api/releases";

// Constants
import { NEXT_404 } from "@/constants/errors";

type EditReleaseConfirmationPageProps = {
  params: Promise<{
    idOrHandle: string;
    releaseShortUrl: string;
  }>;
};

const EditReleaseConfirmationPage = async (
  props: EditReleaseConfirmationPageProps,
) => {
  const params = await props.params;
  const { idOrHandle, releaseShortUrl } = params;
  try {
    const session = await getRequestCookie(await cookies());
    if (!session?.address || !session.jwt) notFound();

    const { address, jwt } = session;

    const user = await getUserById(address);
    if (!user) notFound();

    const release = await getReleaseConfirmation(
      idOrHandle,
      releaseShortUrl,
      jwt,
    );

    if (!release || release.creator.id !== address.toLowerCase()) notFound();

    return <UploadConfirmation releaseData={release} />;
  } catch (error) {
    if (error?.toString() === NEXT_404) notFound();

    setContext("Edit release confirmation page error", {
      idOrHandle,
      releaseShortUrl,
    });
    captureException(error);
    console.error(error);
    // TODO: add custom error message if query fails
    return <div className="text-destructive">Something went wrong</div>;
  }
};

export default EditReleaseConfirmationPage;
