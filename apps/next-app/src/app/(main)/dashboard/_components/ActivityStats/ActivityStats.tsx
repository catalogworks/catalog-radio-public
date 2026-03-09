// Components
import { Suspense } from "react";
import { AvailableBalanceSkeleton } from "../../LoadingSkeletons";
import { AvailableBalance } from "./AvailableBalance";
import { WithdrawButton } from "../WithdrawButton";
import { SplitsBalance } from "./SplitsBalance";
import { StatsItem } from "./StatsItem";

// Utils
import {
  fetchSplitsUserReceivingFrom,
  fetchTotalBalances,
} from "@/utils/api/splits";
import { fetchUSDCBalanceForUser } from "@/utils/erc20balance";
import { formatCrcSalesToUsd } from "@/utils/strings";
import { getSplitCreations } from "@/actions/splits";

// Constants
import {
  MIN_BANK_WITHDRAW_AMOUNT,
  MIN_SPLIT_WITHDRAW_AMOUNT,
} from "@/constants/withdraw";

// Types
import type { GetEmailSubscribersBySubscriptionUserIdQuery } from "@/gql/types/__generated__/hasura/graphql";
import type { Address } from "viem";

type SplitsProps = {
  splitsAvailableBalance: number;
  addressesWithBalance: Address[];
  usdcBalance: number;
};

const ActivityStatsProvider = async ({
  userId,
  splitAddressesWithoutEarnings,
  children,
}: {
  splitAddressesWithoutEarnings: Address[];
  userId: Address;
  children: (props: SplitsProps) => React.ReactNode;
}) => {
  const unvalidatedSplitsInfo = await fetchSplitsUserReceivingFrom(userId);

  // filter out split addresses without any known earnings (to reduce calls to splits api)
  const splitsInfo = unvalidatedSplitsInfo.filter(
    (x) => !splitAddressesWithoutEarnings.includes(x.splitAddress),
  );
  const splitsAddresses = splitsInfo.map((x) => x.splitAddress);
  const splitsPercentages = splitsInfo.map((split) => split.userPercentage);
  const splitsCreations = await getSplitCreations(splitsAddresses);

  const validatedSplitsInfo =
    splitsCreations?.splits_creation
      .map((split) => ({
        address: split.split_address as Address,
        percentage:
          splitsPercentages[
            splitsAddresses.indexOf(split.split_address as Address)
          ],
      }))
      .filter(Boolean) || [];
  const [
    { totalAvailableBalance: splitsAvailableBalance, addressesWithBalance },
    usdcBalance,
  ] = await Promise.all([
    fetchTotalBalances(validatedSplitsInfo),
    fetchUSDCBalanceForUser(userId),
  ]);

  return (
    <>
      {children({
        splitsAvailableBalance,
        addressesWithBalance,
        usdcBalance,
      })}
    </>
  );
};

export const ActivityStats = ({
  emailSubscribers,
  splitAddressesWithoutEarnings,
  allSupportersIds,
  allReferrerIds,
  allSupporterIdsWithEarliestTimestamp,
  totalEarnings, // 10^6
  totalPurchases,
  allFanIds,
  userId,
}: {
  splitAddressesWithoutEarnings: Address[];
  allSupportersIds: `0x${string}`[];
  allFanIds: Address[];
  allReferrerIds: Address[];
  allSupporterIdsWithEarliestTimestamp: {
    id: Address;
    purchaseTimestamp: Date;
  }[];
  emailSubscribers: NonNullable<
    GetEmailSubscribersBySubscriptionUserIdQuery["catalog_users"][0]["email_subscribers"]
  >;
  totalEarnings: number;
  totalPurchases: number;
  userId: Address;
}) => {
  const { sales } = formatCrcSalesToUsd(totalEarnings);
  const showAvailableBalanceTooltip =
    0 < sales && sales < MIN_BANK_WITHDRAW_AMOUNT;

  const supportersText = `${allSupportersIds.length} supporter${allSupportersIds.length !== 1 ? "s" : ""}`;
  return (
    <div className="mt-6 flex flex-col items-center justify-between gap-4 lg:flex-row">
      <div className="flex w-full items-start justify-start gap-6 rounded-2xl border border-border px-9 py-6 md:justify-start md:gap-12 lg:w-auto lg:justify-between">
        <StatsItem
          title="Fans"
          value={allFanIds.length}
          fanIds={allFanIds}
          referrerIds={allReferrerIds}
          supportersWithEarliestPurchaseTimestamp={
            allSupporterIdsWithEarliestTimestamp
          }
          showEmailSupporters
          className="w-[100px]"
          emailSubscribers={emailSubscribers}
        />
        <StatsItem
          title="Purchases"
          value={totalPurchases}
          caption={supportersText}
          supportersWithEarliestPurchaseTimestamp={
            allSupporterIdsWithEarliestTimestamp
          }
          className="min-w-[144px]"
          showEmailSupporters={false}
        />
        <StatsItem
          title="Total earnings"
          value={sales}
          className="hidden min-w-[122px] sm:flex"
          showEmailSupporters={false}
        />
      </div>
      <Suspense fallback={<AvailableBalanceSkeleton />}>
        <ActivityStatsProvider
          splitAddressesWithoutEarnings={splitAddressesWithoutEarnings}
          userId={userId}
        >
          {({ splitsAvailableBalance, usdcBalance, addressesWithBalance }) => {
            const isWithdrawDisabled =
              (usdcBalance < MIN_BANK_WITHDRAW_AMOUNT &&
                splitsAvailableBalance < MIN_SPLIT_WITHDRAW_AMOUNT) ||
              (usdcBalance === 0 && splitsAvailableBalance === 0);
            return (
              <div className="flex w-full flex-1 justify-between gap-6 rounded-2xl border border-border py-6 pl-9 pr-6 lg:w-auto">
                <AvailableBalance
                  showAvailableBalanceTooltip={showAvailableBalanceTooltip}
                  balance={usdcBalance + splitsAvailableBalance}
                />
                <div className="flex min-w-24 flex-grow flex-col items-end justify-between">
                  <SplitsBalance splitsBalance={splitsAvailableBalance} />
                  <WithdrawButton
                    disabled={isWithdrawDisabled}
                    splitsBalance={splitsAvailableBalance}
                    usdcBalance={usdcBalance}
                    splitAddressesWithBalances={addressesWithBalance}
                  />
                </div>
              </div>
            );
          }}
        </ActivityStatsProvider>
      </Suspense>
    </div>
  );
};
