// Utils
import { getServerSession } from "@/utils/api/session";
import { notFound } from "next/navigation";

type PreviewReleaseLayoutProps = {
  children: React.ReactNode;
};

const PreviewReleaseLayout = async ({
  children,
}: PreviewReleaseLayoutProps) => {
  const session = await getServerSession();
  if (!session?.address) notFound();

  return <main className="flex min-h-screen w-full">{children}</main>;
};

export default PreviewReleaseLayout;
