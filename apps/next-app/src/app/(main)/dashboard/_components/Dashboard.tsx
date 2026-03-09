"use client";

// Components
import { Navigation, DASHBOARD_TABS } from "./Navigation";
import { ReleasesTable } from "./Releases/ReleasesTable";
import { PaginationSection } from "./PaginationSection/PaginationSection";
import { WithdrawInfoDialog } from "./WithdrawInfoDialog";
import { ReferralRewardsIntroCredenza } from "@/components/ReferralRewards/ReferralRewardsIntroCredenza";

// Hooks
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useCallback } from "react";


// Types
import type { DashboardArchivedTrack, DashboardItem } from "@/types/selectors";

const { ACTIVITY, PRIVATE } = DASHBOARD_TABS;
const RELEASES_PER_PAGE = 5;

const resolveDashboardTab = (input: DASHBOARD_TABS | string) => {
  // @ts-expect-error — this will safely fail if input is not a DASHBOARD_TABS
  return Object.values(DASHBOARD_TABS).includes(input)
    ? (input as DASHBOARD_TABS)
    : ACTIVITY; // default
};

type DashboardProps = {
  publicItems: DashboardItem[];
  privateItems: DashboardItem[];
  archivedTracks: DashboardArchivedTrack[];
  activityStats: React.ReactNode;
  showWithdrawInfoDialog: boolean;
  initialTab?: DASHBOARD_TABS | string;
  isOnboardedToReferralRewards: boolean;
};

export const Dashboard = ({
  showWithdrawInfoDialog,
  publicItems,
  privateItems,
  archivedTracks,
  activityStats,
  initialTab,
  isOnboardedToReferralRewards,
}: DashboardProps) => {
  const [showReferralRewardsCredenza, setShowReferralRewardsCredenza] =
    useState(!isOnboardedToReferralRewards);

  const resolvedInputTab = resolveDashboardTab(initialTab || ACTIVITY);

  const [currentTab, setCurrentTab] =
    useState<DASHBOARD_TABS>(resolvedInputTab);
  const [currentPage, setCurrentPage] = useState(1);
  const [closedWithdrawDialog, setClosedWithdrawDialog] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();

  const updateUrlTab = useCallback(
    (newTab: DASHBOARD_TABS) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", newTab);
      router.replace(`?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  const handleTabChange = useCallback(
    (newTab: DASHBOARD_TABS) => {
      setCurrentTab(newTab);
      setCurrentPage(1);
      updateUrlTab(newTab);
    },
    [updateUrlTab],
  );

  const numberOfReleases =
    currentTab === ACTIVITY
      ? publicItems.length
      : currentTab === PRIVATE
        ? privateItems.length
        : archivedTracks.length;

  const showPagination = numberOfReleases > RELEASES_PER_PAGE;

  return (
    <>
      <Navigation
        showPrivateTab={!!privateItems.length}
        showArchivedTab={!!archivedTracks.length}
        tab={currentTab}
        setTab={handleTabChange}
      />
      {showWithdrawInfoDialog && !closedWithdrawDialog && (
        <WithdrawInfoDialog onClose={() => setClosedWithdrawDialog(true)} />
      )}
      {showReferralRewardsCredenza && (
        <ReferralRewardsIntroCredenza
          hide={() => setShowReferralRewardsCredenza(false)}
        />
      )}
      {currentTab === ACTIVITY && activityStats}
      <div className="mt-6 flex w-full flex-col overflow-hidden rounded-xl border border-border">
        <ReleasesTable
          tab={currentTab}
          page={currentPage}
          publicItems={publicItems}
          privateItems={privateItems}
          archivedTracks={archivedTracks}
        />
      </div>
      {showPagination && (
        <PaginationSection
          releasesPerPage={RELEASES_PER_PAGE}
          numberOfReleases={numberOfReleases}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      )}
    </>
  );
};
