// Components
import { Text, Heading } from "@/components/ui/Typography";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/Tooltip";
import Image from "next/image";
import Link from "next/link";

// Hooks
import { useUser } from "@/store/UserContext";
import { useEffect, useState } from "react";

// Constants
import { REFERRAL_REWARDS_FAQ } from "@/constants/links";

// Utils
import { fetchUSDCBalanceForUser } from "@/utils/erc20balance";

export const AvailableBalance = () => {
  const { session } = useUser();
  const [usdcBalance, setUsdcBalance] = useState<number | null>(null);

  useEffect(() => {
    if (session?.address) {
      fetchUSDCBalanceForUser(session.address).then((balance) =>
        setUsdcBalance(balance),
      );
    }
  }, [session]);

  return (
    <div className="flex flex-1 flex-col gap-2 rounded-lg bg-card px-4 py-5">
      <Text variant="text" className="text-muted-foreground">
        Available balance{" "}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Image
                className="mb-1 inline opacity-50"
                src="/assets/icons/misc/info.svg"
                alt="Info icon"
                width={16}
                height={16}
              />
            </TooltipTrigger>
            <TooltipContent className="px-3 py-2">
              <div className="flex w-[245px] flex-col text-accent-foreground">
                <Text className="text-sm">
                  Spend your balance on Catalog or withdraw via your dashboard.{" "}
                  <Link
                    className="underline hover:text-primary-hover"
                    target="_blank"
                    href={REFERRAL_REWARDS_FAQ}
                  >
                    Learn more.
                  </Link>
                </Text>
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </Text>
      {usdcBalance === null ? (
        <Skeleton className="h-8 w-16 rounded-xl" />
      ) : (
        <Heading as="h2">${usdcBalance?.toFixed(2)}</Heading>
      )}
    </div>
  );
};
