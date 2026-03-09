"use client";

// Components
import { Text, Heading } from "@/components/ui/Typography";
import { ListenerStats } from "./ListenerStats";
import { AvailableBalance } from "./AvailableBalance";

export const ListenerRewardsSettingsForm = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Heading as="h4">Referral rewards</Heading>
        <div>
          <Text variant="caption" as="span">
            Artists & labels can share 10% of earnings when you help others
            discover and support their music. Look for the{" "}
          </Text>
          <img
            className="inline"
            src="/assets/icons/misc/referral-rewards.svg"
          />
          <Text variant="caption" as="span">
            {" "}
            symbol on a record page.
          </Text>
        </div>
      </div>
      <AvailableBalance />
      <ListenerStats />
    </div>
  );
};
