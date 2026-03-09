// Components
import { StatsItem } from "./StatsItem";

export type AvailableBalanceProps = {
  showAvailableBalanceTooltip: boolean;
  balance: number;
};

export const AvailableBalance = async ({
  showAvailableBalanceTooltip,
  balance,
}: AvailableBalanceProps) => (
  <StatsItem
    title="Current balance"
    value={balance}
    showAvailableBalanceTooltip={showAvailableBalanceTooltip}
  />
);
