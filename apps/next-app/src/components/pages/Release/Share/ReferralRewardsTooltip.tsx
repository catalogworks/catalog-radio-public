// Components
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/Tooltip";
import { ReferralRewards } from "@/components/icons/misc/ReferralRewards";
import { Text } from "@/components/ui/Typography";

import { REFERRAL_REWARDS_FAQ } from "@/constants/links";
import Link from "next/link";

export const ReferralRewardsTooltip = ({
  isReferralRewardsEnabled,
}: { isReferralRewardsEnabled: boolean }) => {
  if (!isReferralRewardsEnabled) return <></>;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex justify-center gap-2 text-brand">
            <ReferralRewards />
            This record has referral rewards enabled!
          </div>
        </TooltipTrigger>
        <TooltipContent className="flex w-[245px] flex-col px-3 py-2">
          <Text className="text-sm text-[var(--palette-accent-foreground)]">
            Share and earn 10% on every purchase made through your link.{" "}
            <Link
              className="underline hover:text-primary-hover"
              target="_blank"
              href={REFERRAL_REWARDS_FAQ}
            >
              Learn more.
            </Link>
          </Text>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
