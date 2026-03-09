// Components
import { ProfileHoverCard } from "@/components/ProfileHoverCard";
import { Avatar } from "@/components/Avatar/Avatar";
import Link from "next/link";

// Utils
import { getRecordSupporterIds } from "@/utils/supporters";
import { getServerSession } from "@/utils/api/session";
import { getUsersById } from "@/utils/api/users";

// Constants
import { RECORD_SUPPORTERS } from "@/constants/mixpanel";

// Types
import type { RecordPageRecord } from "@/types/selectors";
import type { Address } from "viem";

export const Supporters = async (
  props: RecordPageRecord & { recentSupporter?: Address },
) => {
  const session = await getServerSession();
  const followerId = session?.address;

  const supporterIds = getRecordSupporterIds(props);
  if (props.recentSupporter && !supporterIds.includes(props.recentSupporter)) {
    supporterIds.push(props.recentSupporter);
  }
  const supporters = await getUsersById(supporterIds, followerId);

  return supporters.map((user) => (
    <ProfileHoverCard key={user.id} profile={user} location={RECORD_SUPPORTERS}>
      <Link href={`/${user.handle ?? user.id}`} passHref>
        <Avatar userId={user.id} username={user.name} src={user.picture_uri} />
      </Link>
    </ProfileHoverCard>
  ));
};
