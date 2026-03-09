// Components
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/Tooltip";
import { Text } from "@/components/ui/Typography";
import Image from "next/image";
import { cn } from "@/utils/tailwind";

export const BuyToPlayTooltip = ({ hidden }: { hidden: boolean }) => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <Image
          src="/assets/icons/misc/buy-to-play.svg"
          alt="info"
          width={24}
          height={24}
          draggable={false}
          className={cn(
            "select-none transition-opacity duration-200 ease-in-out",
            hidden ? "opacity-0" : "opacity-50",
          )}
        />
      </TooltipTrigger>
      <TooltipContent className="px-3 py-2">
        <Text className="text-sm">Purchase required to listen</Text>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);
