import { HelpMenu } from "@/components/menus/HelpMenu/HelpMenu";

type EditReleaseLayoutProps = { children: React.ReactNode };

const EditReleaseLayout = async ({ children }: EditReleaseLayoutProps) => {
  return (
    <main className="mx-auto flex max-w-[1440px] flex-col place-items-center px-4 py-30 md:px-24">
      {children}
      <HelpMenu />
    </main>
  );
};

export default EditReleaseLayout;
