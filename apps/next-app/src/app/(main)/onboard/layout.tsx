// Utils
import { getServerSession } from "@/utils/api/session";
import { getUserById } from "@/utils/api/users";
import { redirect } from "next/navigation";

const OnboardLayout = async ({ children }: { children: React.ReactNode }) => {
  const session = await getServerSession();
  if (!session?.address) redirect("/");

  let isCreator = false;
  let acceptedTerms = false;

  try {
    const user = await getUserById(session?.address);
    if (!user) redirect("/");

    const { is_label, isArtist, is_c2_artist, accepted_tos } = user;
    isCreator = is_label || (isArtist && is_c2_artist);
    acceptedTerms = accepted_tos;
  } catch (_error) {
    redirect("/");
  }
  if (isCreator && acceptedTerms) redirect("/upload");

  return (
    <div className="mt-16 flex min-h-[calc(100vh-64px)] items-center justify-center px-4">
      {children}
    </div>
  );
};

export default OnboardLayout;
