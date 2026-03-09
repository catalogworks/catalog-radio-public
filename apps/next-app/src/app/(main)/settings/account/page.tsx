// Components
import AccountSettingsForm from "./_components/AccountSettingsForm";

// Utils
import { getRequestCookie } from "@/utils/api/session";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";

// Types
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Settings" };

const AccountSettingsPage = async () => {
  const session = await getRequestCookie(await cookies());
  if (!session?.jwt) notFound();
  return <AccountSettingsForm />;
};

export default AccountSettingsPage;
