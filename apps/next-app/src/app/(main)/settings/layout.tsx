// Components
import { Heading } from "@/components/ui/Typography";
import { BackButton } from "@/components/Navigation/BackButton";
import { SettingsNav } from "./_components/SettingsNav";

const SettingsLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <main className="flex h-screen w-full flex-col items-center pt-30">
      <div className="flex w-full flex-col gap-8 px-6 pb-30 sm:w-[450px] sm:px-0">
        <Heading as="h1" variant="h3" className="mb-4">
          Settings
        </Heading>
        <SettingsNav />
        {children}
        <BackButton />
      </div>
    </main>
  );
};

export default SettingsLayout;
