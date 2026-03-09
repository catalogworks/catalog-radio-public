// Components
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/Tooltip";
import { Text } from "@/components/ui/Typography";
import Image from "next/image";


export const FansTooltip = () => (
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
      <TooltipContent className="max-w-[245px] px-3 py-2">
        <Text className="text-sm">
          Fans combines supporters, referrers and users on your mailing list
        </Text>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);
