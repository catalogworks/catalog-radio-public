// Components
import { DesktopOnlyMsg } from "@/components/pages/Upload/DesktopOnlyMsg";
import OnboardContainer from "./_components/OnboardContainer";

// Utils
import { getServerSession } from "@/utils/api/session";
import { getUserEmailsByIds } from "@/utils/api/users";
import { getIsMobileDevice } from "@/utils/device";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

const Onboard = async () => {
  const isMobileDevice = getIsMobileDevice(await headers());
  if (isMobileDevice) return <DesktopOnlyMsg />;

  const session = await getServerSession();
  if (!session?.address) redirect("/");

  const emails = await getUserEmailsByIds([session?.address]);
  const email = emails[0]?.email || undefined;
  const initialState = session?.isLabel ? "label-access-granted" : "start";

  return (
    <OnboardContainer initialState={initialState} initialHasEmail={!!email} />
  );
};

export default Onboard;
