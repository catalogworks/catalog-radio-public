// Components
import {
  Tooltip as ShadcnTooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/Tooltip";
import { Text } from "@/components/ui/Typography";
import { Info } from "@/components/icons/misc/Info";

export const Tooltip = ({ text }: { text: string }) => (
  <TooltipProvider>
    <ShadcnTooltip>
      <TooltipTrigger asChild>
        <Info size={16} color="var(--palette-foreground)" />
      </TooltipTrigger>
      <TooltipContent className="px-3 py-2">
        <Text className="text-sm">{text}</Text>
      </TooltipContent>
    </ShadcnTooltip>
  </TooltipProvider>
);
