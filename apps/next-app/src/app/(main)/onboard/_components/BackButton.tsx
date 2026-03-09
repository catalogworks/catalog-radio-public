// Components
import { Button } from "@/components/ui/Button";
import { ChevronLeftIcon } from "lucide-react";

// Utils
import { cn } from "@/utils/tailwind";

type BackButtonProps = {
  onClick: () => void;
  className?: string;
};

export const BackButton = ({ onClick, className }: BackButtonProps) => (
  <Button
    variant="none"
    onClick={onClick}
    widthMode="fit"
    className={cn("!absolute left-4 top-20 z-50", className)}
  >
    <ChevronLeftIcon className="h-6 w-6 select-none text-primary" />
  </Button>
);
