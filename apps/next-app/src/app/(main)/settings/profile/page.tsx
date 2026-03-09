// Components
import ProfileSettingsForm from "./_components/ProfileSettingsForm";

// Utils
import { getServerSession } from "@/utils/api/session";
import { notFound } from "next/navigation";

// Types
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Settings" };

const ProfileSettingsPage = async () => {
  const session = await getServerSession();
  if (!session?.jwt) notFound();

  return <ProfileSettingsForm />;
};

export default ProfileSettingsPage;
