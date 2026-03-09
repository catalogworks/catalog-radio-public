import { HelpMenu } from "@/components/menus/HelpMenu/HelpMenu";

type UploadLayoutProps = { children: React.ReactNode };

const UploadLayout = ({ children }: UploadLayoutProps) => (
  <main className="mx-auto flex min-h-[100vh] max-w-[1440px] flex-col place-items-center px-4 py-30 md:px-24">
    {children}
    <HelpMenu />
  </main>
);

export default UploadLayout;
