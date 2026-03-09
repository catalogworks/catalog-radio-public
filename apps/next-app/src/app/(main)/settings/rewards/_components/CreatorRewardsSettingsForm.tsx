"use client";

import { Text, Heading } from "@/components/ui/Typography";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { ListenerStats } from "./ListenerStats";
import { AvailableBalance } from "./AvailableBalance";
import { CreatorStats } from "./CreatorStats";

// Hooks
import { useCallback, useEffect, useState } from "react";
import { useUser } from "@/store/UserContext";

// Utils
import { updateCRReferralRewards } from "@/actions/updateCRReferralRewards";
import { toast } from "sonner";

// Types
import type { Address } from "viem";

export const CreatorRewardsSettingsForm = () => {
  const { user, userId, jwt } = useUser();
  const [referralRewardsEnabled, setReferralRewardsEnabled] = useState<
    boolean | null
  >(
    user?.cr_contracts[0]?.crc[0]?.is_referral_reward_enabled ??
      user?.lazy_referral_rewards_enabled ??
      null,
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setReferralRewardsEnabled(
      user?.cr_contracts[0]?.crc[0]?.is_referral_reward_enabled ??
        user?.lazy_referral_rewards_enabled ??
        null,
    );
  }, [user]);

  const handleSaveClick = useCallback(async () => {
    if (referralRewardsEnabled === null) return;
    setSaving(true);
    const { success } = await updateCRReferralRewards(
      userId as Address,
      referralRewardsEnabled,
      jwt,
    );

    setSaving(false);

    if (success) {
      toast.success(
        `Referral rewards are now ${referralRewardsEnabled ? "enabled" : "disabled"}`,
      );
    } else {
      toast.error(
        `There was a problem ${referralRewardsEnabled ? "enabling" : "disabling"} referral rewards. Please try again later.`,
      );
    }
  }, [referralRewardsEnabled, userId, jwt]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex">
          <Heading as="h4">Referral rewards</Heading>
          {referralRewardsEnabled === null ? (
            <Skeleton className="ml-auto w-[44px] h-[24px] rounded-full" />
          ) : (
            <Switch
              checked={referralRewardsEnabled}
              onCheckedChange={setReferralRewardsEnabled}
              className="ml-auto data-[state=checked]:bg-brand data-[state=unchecked]:bg-input"
            />
          )}
        </div>
        <div>
          <Text variant="caption" as="span">
            Share 10% of earnings with fans who help others discover and support
            your music, growing your reach and revenue.
          </Text>
        </div>
      </div>
      <AvailableBalance />
      <div className="flex flex-col gap-2">
        <Text variant="caption">As a creator</Text>
        <CreatorStats />
      </div>
      <div className="flex flex-col gap-2">
        <Text variant="caption">As a fan</Text>
        <ListenerStats />
      </div>
      <Button
        disabled={referralRewardsEnabled == null || saving}
        onClick={handleSaveClick}
        variant="default"
        className="w-full mt-4"
      >
        Save
      </Button>
    </div>
  );
};
