// Components
import { Heading } from "@/components/ui/Typography";
import { ActivityStats } from "./_components/ActivityStats/ActivityStats";
import { Dashboard } from "./_components/Dashboard";
import { Custom404 } from "@/components/Custom404";

// Utils
import { cookies } from "next/headers";
import { getRequestCookie } from "@/utils/api/session";
import { getRecordsForDashboard } from "@/utils/api/releases";
import {
  sortByValueReceived,
  extractTracksWithSalesFromReleases,
  getArchivedTracksWithSales,
  getTotalPurchases,
  sortByCreatedAt,
} from "@/utils/selectors/release";
import {
  getReleasesSupportersIdsWithEarliestPurchaseTimestamp,
  getReleasesSupportersIds,
  getReleasesReferrerIds,
} from "@/utils/supporters";
import {
  calculateTotalSplitEarnings,
  getSplitAddressesWithoutEarnings,
} from "@/utils/splits";
import {
  getUserEmailSubscribers,
  getUsersById,
  getUserViewedWithdrawInfoById,
} from "@/utils/api/users";
import {
  extractCollaboratorIdsFromDrafts,
  mergeCollaboratorsWithDrafts,
} from "@/utils/collaborators";

// Types
import type { DashboardArchivedTrack } from "@/types/selectors";
import type { Metadata } from "next";
import type { Address } from "viem";

export const metadata: Metadata = { title: "Dashboard" };

type DashboardProps = {
  searchParams: Promise<{ userId: string; tab?: string }>;
};

const DashboardPage = async (props: DashboardProps) => {
  const searchParams = await props.searchParams;
  const { userId } = searchParams;

  const session = await getRequestCookie(await cookies());
  if (!session?.jwt) return <Custom404 />;

  // Enable admin accounts to view other users dashboard via URL query param
  const computedUserId = (
    session.isAdmin && userId
      ? userId.toLowerCase()
      : session.address?.toLowerCase()
  ) as `0x${string}`;

  if (!computedUserId) return <Custom404 />;

  const { result } = await getUserViewedWithdrawInfoById(computedUserId);

  // if the getUserViewedWithdrawInfoById call fails then we by default show them the dialog
  const viewedWithdrawInfoDialog = Boolean(result);

  const [
    {
      isOnboardedToReferralRewards,
      releases,
      archivedTracks,
      drafts: dashboardDrafts,
    },
    emailSubscribers,
  ] = await Promise.all([
    getRecordsForDashboard({
      userId: computedUserId,
    }),
    getUserEmailSubscribers(computedUserId, {
      useAdmin: true,
    }),
  ]);

  const draftCollaboratorIds =
    extractCollaboratorIdsFromDrafts(dashboardDrafts);
  const draftCollaborators = await getUsersById(draftCollaboratorIds);
  const drafts = mergeCollaboratorsWithDrafts(
    dashboardDrafts,
    draftCollaborators,
  );

  const splitAddressesWithoutEarnings = getSplitAddressesWithoutEarnings(
    releases,
    computedUserId,
  );

  const { totalSplitEarnings, totalNonSplitEarnings } =
    calculateTotalSplitEarnings(releases, computedUserId);

  const totalEarnings = totalNonSplitEarnings + totalSplitEarnings;

  const totalPurchases = getTotalPurchases(releases, archivedTracks);

  const publicReleases = releases.filter(
    (release) => release.is_live && !release.is_hidden_by_artist,
  );
  const publicTracks = extractTracksWithSalesFromReleases(
    publicReleases,
    computedUserId,
  );

  const sortedPublicTracksAndReleases = sortByValueReceived([
    ...publicReleases,
    ...publicTracks,
  ]);

  // Scheduled (!is_live) and hidden releases
  const privateReleases = releases?.filter(
    (release) => !release.is_live || release.is_hidden_by_artist,
  );

  const privateTracks = extractTracksWithSalesFromReleases(
    privateReleases,
    computedUserId,
  );

  const sortedPrivateReleasesBySales = sortByCreatedAt([
    ...privateReleases,
    ...privateTracks,
    ...drafts,
  ]);

  const archivedTracksWithSales = getArchivedTracksWithSales(archivedTracks);

  const sortedArchivedTracksBySales = sortByValueReceived(
    archivedTracksWithSales,
  ) as DashboardArchivedTrack[];

  const allReferrerIds = getReleasesReferrerIds(releases);
  const allSupportersIds = getReleasesSupportersIds(releases);
  const allSupportersIdsWithEarliestPurchaseTimestamp =
    getReleasesSupportersIdsWithEarliestPurchaseTimestamp(releases);
  const allSubscriberIds = emailSubscribers.map((x) => x.subscriber.id);

  // fans = union(subscribers, supporters, referrers)
  const allFanIds = Array.from(
    new Set([...allSupportersIds, ...allSubscriberIds, ...allReferrerIds]),
  ) as Address[];

  return (
    <>
      <Heading variant="h2" as="h1" className="text-4xl font-medium">
        Dashboard
      </Heading>
      <Dashboard
        isOnboardedToReferralRewards={isOnboardedToReferralRewards}
        showWithdrawInfoDialog={!viewedWithdrawInfoDialog}
        publicItems={sortedPublicTracksAndReleases}
        privateItems={sortedPrivateReleasesBySales}
        archivedTracks={sortedArchivedTracksBySales}
        activityStats={
          <ActivityStats
            splitAddressesWithoutEarnings={splitAddressesWithoutEarnings}
            allSupportersIds={allSupportersIds}
            allReferrerIds={allReferrerIds}
            allFanIds={allFanIds}
            emailSubscribers={emailSubscribers}
            allSupporterIdsWithEarliestTimestamp={
              allSupportersIdsWithEarliestPurchaseTimestamp
            }
            totalEarnings={totalEarnings}
            totalPurchases={totalPurchases}
            userId={computedUserId}
          />
        }
        initialTab={searchParams.tab}
      />
    </>
  );
};

export default DashboardPage;
