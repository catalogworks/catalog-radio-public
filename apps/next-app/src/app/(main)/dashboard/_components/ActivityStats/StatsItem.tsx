"use client";

// Components
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/Tooltip";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";
import NumberFlow from "@number-flow/react";
import { SupportersCredenza } from "../SupportersCredenza";
import { FansTooltip } from "./FansTooltip";

// Hooks
import { useEffect, useState } from "react";

// Utils
import { cn } from "@/utils/tailwind";
import { formatUsd } from "@/utils/strings";

// Types
import type { Address } from "viem";
import type { GetEmailSubscribersBySubscriptionUserIdQuery } from "@/gql/types/__generated__/hasura/graphql";

// Constants
import { ABOUT_LINKS } from "@/constants/links";
import { MIN_BANK_WITHDRAW_AMOUNT } from "@/constants/withdraw";

const AvailableBalanceTooltip = () => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Image
            src="/assets/icons/misc/info.svg"
            alt="Info icon"
            width={16}
            height={16}
          />
        </TooltipTrigger>
        <TooltipContent className="px-3 py-2">
          <div className="flex w-[245px] flex-col text-accent-foreground">
            <Text className="text-sm">
              A minimum available balance of {formatUsd(MIN_BANK_WITHDRAW_AMOUNT)}
              is required to withdraw to your bank.
            </Text>
            <Link
              href={ABOUT_LINKS.HELP.link}
              target="_blank"
              className="underline"
            >
              Learn more
            </Link>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

type StatsItemProps = {
  title: "Purchases" | "Total earnings" | "Current balance" | "Fans";
  value: number;
  caption?: string;
  className?: string;
  fanIds?: Address[];
  referrerIds?: Address[];
  supportersWithEarliestPurchaseTimestamp?: {
    id: `0x${string}`;
    purchaseTimestamp: Date;
  }[];
  showAvailableBalanceTooltip?: boolean;
  showEmailSupporters?: boolean;
  emailSubscribers?: NonNullable<
    GetEmailSubscribersBySubscriptionUserIdQuery["catalog_users"][0]["email_subscribers"]
  >;
};

export const StatsItem = ({
  title,
  value,
  caption = "USD",
  className,
  fanIds,
  referrerIds,
  supportersWithEarliestPurchaseTimestamp,
  showAvailableBalanceTooltip = false,
  showEmailSupporters = false,
  emailSubscribers,
}: StatsItemProps) => {
  const [isSupportersCredenzaOpen, setIsSupportersCredenzaOpen] =
    useState(false);

  // NumberFlow needs the value prop to change in order to animate
  const [finalValue, setFinalValue] = useState(0);
  useEffect(() => setFinalValue(value), [value]);

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-center gap-1">
        <Text className="whitespace-nowrap text-sm sm:text-base">{title}</Text>
        {showAvailableBalanceTooltip && <AvailableBalanceTooltip />}
        {title === "Fans" && <FansTooltip />}
      </div>
      {value ? (
        <NumberFlow
          value={finalValue}
          transformTiming={{ duration: 800, easing: "ease-in-out" }}
          spinTiming={{ duration: 800, easing: "ease-in-out" }}
          isolate
          locales={["en-US"]}
          format={
            title === "Purchases" || title === "Fans"
              ? { notation: "compact" }
              : {
                  currency: "USD",
                  style: "currency",
                  maximumFractionDigits: !value ? 0 : 2,
                }
          }
        />
      ) : (
        <Text className="text-2xl font-medium leading-none sm:text-3xl">
          {["Fans", "Purchases"].includes(title) ? "0" : "$0"}
        </Text>
      )}
      {title === "Fans" ? (
        fanIds?.length ? (
          <>
            <Button
              variant="textUnderlineSecondary"
              disabled={false}
              className="whitespace-nowrap disabled:opacity-100 sm:text-base"
              onClick={() => setIsSupportersCredenzaOpen(true)}
            >
              View all
            </Button>
            <SupportersCredenza
              isOpen={isSupportersCredenzaOpen}
              supportersIds={fanIds}
              referrerIds={referrerIds}
              supportersIdsWithEarliestPurchaseTimestamp={
                supportersWithEarliestPurchaseTimestamp ?? []
              }
              onOpenChange={setIsSupportersCredenzaOpen}
              mailingListEnabled={showEmailSupporters}
              emailSubscribers={emailSubscribers}
            />
          </>
        ) : null
      ) : (
        <Text className="whitespace-nowrap text-sm text-muted-foreground sm:text-base">
          {caption}
        </Text>
      )}
    </div>
  );
};
