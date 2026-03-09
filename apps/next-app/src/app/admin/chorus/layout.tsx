// Components
import { SidebarProvider } from "@/components/ui/Sidebar";

// Utils
import { getServerSession } from "@/utils/api/session";
import { notFound } from "next/navigation";

type DesignSystemLayoutProps = { children: React.ReactNode };

const DesignSystemLayout = async ({ children }: DesignSystemLayoutProps) => {
  const session = await getServerSession();
  if (!session?.isAdmin) return notFound();

  return (
    <SidebarProvider>
      <main className="flex min-h-[calc(100vh-60px)] w-full">{children}</main>
    </SidebarProvider>
  );
};

export default DesignSystemLayout;
