// Components
import { InviteTracker } from "./InviteTracker";
import { InviteForm } from "./InviteForm";

// Utils
import { getServerSession } from "@/utils/api/session";
import { notFound } from "next/navigation";

const InvitePage = async () => {
  const session = await getServerSession();
  if (!session?.isAdmin && !session?.isCurator) return notFound();

  return (
    <div className="flex h-screen w-full flex-col justify-center gap-8 xs:flex-row">
      <InviteForm />
      <InviteTracker />
    </div>
  );
};

export default InvitePage;
