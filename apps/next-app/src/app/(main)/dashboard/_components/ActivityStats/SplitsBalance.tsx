// Components
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/Tooltip";
import { Text } from "@/components/ui/Typography";
import Image from "next/image";
import Link from "next/link";

// Utils
import { formatUsd } from "@/utils/strings";

// Constants
import { MIN_SPLIT_WITHDRAW_AMOUNT } from "@/constants/withdraw";
import { ABOUT_LINKS } from "@/constants/links";

export const SplitsBalance = ({ splitsBalance }: { splitsBalance: number }) => {
  if (splitsBalance < MIN_SPLIT_WITHDRAW_AMOUNT) return <div />;
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-1">
            <Text className="text-sm text-accent-foreground">
              Split balance: {formatUsd(splitsBalance)}
            </Text>
            <Image
              src="/assets/icons/misc/info.svg"
              alt="Info icon"
              width={16}
              height={16}
            />
          </div>
        </TooltipTrigger>
        <TooltipContent className="px-3 py-2">
          <div className="flex w-[245px] flex-col text-accent-foreground">
            <Text className="text-sm">
              A {formatUsd(MIN_SPLIT_WITHDRAW_AMOUNT)} minimum split balance is
              required to withdraw split earnings.
            </Text>
            <Link
              href={ABOUT_LINKS.HELP.link}
              target="_blank"
              className="w-fit underline"
            >
              Learn more
            </Link>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
