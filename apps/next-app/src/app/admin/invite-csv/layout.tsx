// Components
import { Heading, Text } from "@/components/ui/Typography";

// Utils
import { getServerSession } from "@/utils/api/session";
import { notFound } from "next/navigation";

type InviteCsvLayoutProps = { children: React.ReactNode };

const InviteCsvLayout = async ({ children }: InviteCsvLayoutProps) => {
  const session = await getServerSession();
  if (!session?.isAdmin && !session?.isCurator) return notFound();

  return (
    <main className="flex min-h-[80vh] w-full flex-col items-center justify-center gap-5 p-6">
      <Heading variant="h2">Import creators</Heading>
      <Text>
        To generate creator accounts without sending them emails, upload a .csv
        with two columns (Name, Email)
      </Text>
      <Text variant="caption">Artists only (for now)</Text>
      {children}
    </main>
  );
};

export default InviteCsvLayout;
