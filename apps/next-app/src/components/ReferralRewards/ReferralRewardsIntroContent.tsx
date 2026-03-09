// Components
import { Text, Heading } from "@/components/ui/Typography";
import { Separator } from "@/components/ui/Separator";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import Image from "next/image";
import { ReferralRewards } from "@/components/icons/misc/ReferralRewards";
import Link from "next/link";

// Hooks
import { useState } from "react";

// Utils
import { cn } from "@/utils/tailwind";

// Constants
import { REFERRAL_REWARDS_FAQ } from "@/constants/links";

interface ReferralRewardsIntroProps {
  onSave: (enabled: boolean) => void;
  isExiting?: boolean;
  className?: string;
}

export const ReferralRewardsIntroContent = ({
  onSave,
  isExiting = false,
  className,
}: ReferralRewardsIntroProps) => {
  const [referralRewardsEnabled, setReferralRewardsEnabled] = useState(true);

  const handleSaveClick = () => {
    onSave(referralRewardsEnabled);
  };

  return (
    <div
      className={cn(
        "flex w-full max-w-md flex-col items-center gap-4",
        className,
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "relative opacity-0",
          isExiting ? "animate-slide-out-to-left-slow" : "animate-fade-in-slow",
        )}
        style={{ animationDelay: isExiting ? "0ms" : "200ms" }}
      >
        <div className="relative h-[120px] w-[120px]">
          {/* Enabled icon */}
          <ReferralRewards
            title="Referral rewards enabled"
            size={120}
            color="var(--brand)"
            className={cn(
              "absolute inset-0 transition-opacity duration-300 ease-in-out",
              referralRewardsEnabled ? "opacity-100" : "opacity-0",
            )}
          />
          {/* Disabled icon */}
          <Image
            src="/assets/icons/misc/referral-rewards-disabled.svg"
            alt="Referral rewards disabled"
            width={120}
            height={120}
            className={cn(
              "absolute inset-0 transition-opacity duration-300 ease-in-out",
              referralRewardsEnabled ? "opacity-0" : "opacity-100",
            )}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {/* Title */}
        <Heading
          variant="h4"
          className={cn(
            "text-center opacity-0",
            isExiting
              ? "animate-slide-out-to-left-slow"
              : "animate-fade-in-slow",
          )}
          style={{ animationDelay: isExiting ? "0ms" : "400ms" }}
        >
          Music spreads best through people
        </Heading>

        {/* Description */}
        <Text
          variant="text"
          className={cn(
            "max-w-md text-center text-foreground-dim opacity-0",
            isExiting
              ? "animate-slide-out-to-left-slow"
              : "animate-fade-in-slow",
          )}
          style={{ animationDelay: isExiting ? "0ms" : "600ms" }}
        >
          Share 10% of earnings with fans who help others discover and support
          your music, growing your reach and revenue.
        </Text>
      </div>

      <Separator
        className={cn(
          "opacity-0",
          isExiting ? "animate-slide-out-to-left-slow" : "animate-fade-in-slow",
        )}
        style={{ animationDelay: isExiting ? "0ms" : "600ms" }}
      />

      {/* Toggle Section */}
      <div
        className={cn(
          "flex w-full flex-col gap-2 opacity-0",
          isExiting ? "animate-slide-out-to-left-slow" : "animate-fade-in-slow",
        )}
        style={{ animationDelay: isExiting ? "0ms" : "800ms" }}
      >
        <div className="flex items-center justify-between">
          <div>
            <Text variant="text" className="font-medium">
              Referral rewards
            </Text>
            <Text variant="textSmall" className="text-foreground-dim">
              Update at any time via your settings
            </Text>
          </div>
          <Switch
            checked={referralRewardsEnabled}
            onCheckedChange={setReferralRewardsEnabled}
            className="data-[state=checked]:bg-brand data-[state=unchecked]:bg-input"
          />
        </div>
      </div>

      {/* Buttons */}
      <div
        className={cn(
          "mt-2 flex w-full gap-3 opacity-0",
          isExiting ? "animate-slide-out-to-left-slow" : "animate-fade-in-slow",
        )}
        style={{
          animationDelay: isExiting ? "0ms" : "1000ms",
          animationDuration: isExiting ? "300ms" : "750ms",
        }}
      >
        <Button asChild variant="outlineSecondary" className="min-w-[160px]">
          <Link
            href={REFERRAL_REWARDS_FAQ}
            target="_blank"
            rel="noopener noreferrer"
          >
            Learn more
          </Link>
        </Button>
        <Button
          onClick={handleSaveClick}
          variant={referralRewardsEnabled ? "brand" : "secondary"}
          className="min-w-[160px]"
        >
          Save
        </Button>
      </div>
    </div>
  );
};
