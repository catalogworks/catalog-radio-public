// Components
import UploadForm from "@/components/pages/Upload/UploadForm";
import { Custom404 } from "@/components/Custom404";

// Utils
import { getUserById, getUserEmailsByIds } from "@/utils/api/users";
import { getServerSession } from "@/utils/api/session";
import { redirect } from "next/navigation";

// Types
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Upload" };

export const maxDuration = 60; // max duration for uploadRelease server action

const className404 = "flex flex-1 flex-col items-center justify-center";

const Upload = async () => {
  const session = await getServerSession();

  const isCreator =
    session?.isLabel || (session?.isArtist && session?.isC2Artist);

  if (!session?.address || !isCreator) {
    return <Custom404 className={className404} />;
  }

  const user = await getUserById(session.address);
  if (!user) return <Custom404 className={className404} />;
  if (!user.accepted_tos) redirect("/onboard");

  const userEmails = await getUserEmailsByIds([session.address]);
  const email = userEmails[0]?.email || undefined;

  return (
    <UploadForm
      email={email}
      idOrHandle={user.handle || user.id}
      creatorName={user.name}
      creatorHandle={user.handle}
      isLabel={user.is_label}
    />
  );
};

export default Upload;
