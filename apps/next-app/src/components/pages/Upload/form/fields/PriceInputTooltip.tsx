// Components
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/Tooltip";
import { Text } from "@/components/ui/Typography";
import { Info } from "@/components/icons/misc/Info";

export const PriceInputTooltip = () => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <Info size={16} />
      </TooltipTrigger>
      <TooltipContent className="max-w-[245px] px-3 py-2">
        <Text className="text-sm">
          We recommend using a round number (e.g. $1, not $0.99)
        </Text>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);
