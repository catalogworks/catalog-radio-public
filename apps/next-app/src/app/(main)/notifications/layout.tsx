// Components
import { Heading } from "@/components/ui/Typography";
import { BackButton } from "@/components/Navigation/BackButton";

const NotificationsLayout = async ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <main className="flex h-screen w-full flex-col items-center pt-20 sm:pt-30">
    <div className="flex w-full flex-col gap-8 px-6 pb-30 sm:w-[650px] sm:px-0">
      <Heading as="h1" variant="h3" className="mb-4">
        Notifications
      </Heading>
      {children}
      <BackButton />
    </div>
  </main>
);

export default NotificationsLayout;
