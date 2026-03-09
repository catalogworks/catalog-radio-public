// Components
import { Custom404 } from "@/components/Custom404";

// Utils
import { getRequestCookie } from "@/utils/api/session";
import { cookies } from "next/headers";

type DashboardLayoutProps = { children: React.ReactNode };

const DashboardLayout = async ({ children }: DashboardLayoutProps) => {
  const session = await getRequestCookie(await cookies());

  const isInvalidSession = !session?.jwt;
  const isArtist = session?.isArtist && session?.isC2Artist;
  const isLabel = session?.isLabel;

  if (isInvalidSession || (!isArtist && !isLabel)) {
    return <Custom404 />;
  }

  return (
    <div className="mx-auto my-15 flex flex-col px-5 py-8 sm:px-8 sm:py-16 md:max-w-[980px] lg:px-0 2xl:max-w-[980px]">
      {children}
    </div>
  );
};

export default DashboardLayout;
