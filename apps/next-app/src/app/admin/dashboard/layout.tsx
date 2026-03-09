// Components
import { Heading } from "@/components/ui/Typography";
import { AdminDashboardNav } from "./AdminDashboardNav";

// Utils
import { getRequestCookie } from "@/utils/api/session";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";

type AdminDashboardLayoutProps = { children: React.ReactNode };

const AdminDashboardLayout = async ({
  children,
}: AdminDashboardLayoutProps) => {
  const session = await getRequestCookie(await cookies());
  if (!session?.isAdmin) return notFound();

  return (
    <main className="flex flex-col gap-5 p-6">
      <Heading variant="h2">Admin dashboard</Heading>
      <AdminDashboardNav />
      {children}
    </main>
  );
};

export default AdminDashboardLayout;
