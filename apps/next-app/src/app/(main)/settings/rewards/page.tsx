// Utils
import { getServerSession } from "@/utils/api/session";
import { notFound } from "next/navigation";

// Types
import type { Metadata } from "next";
import { ListenerRewardsSettingsForm } from "./_components/ListenerRewardsSettingsForm";
import { CreatorRewardsSettingsForm } from "./_components/CreatorRewardsSettingsForm";

export const metadata: Metadata = { title: "Settings" };

const RewardsSettingsPage = async () => {
  const session = await getServerSession();
  if (!session?.jwt) notFound();

  return session.isArtist || session.isLabel ? (
    <CreatorRewardsSettingsForm />
  ) : (
    <ListenerRewardsSettingsForm />
  );
};

export default RewardsSettingsPage;
