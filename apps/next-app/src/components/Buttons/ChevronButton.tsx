// Components
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../ui/Button";

type ChevronButtonProps = {
  direction: "left" | "right";
  disabled?: boolean;
  onClick: () => void;
  className?: string;
};

export const ChevronButton = ({
  direction,
  disabled,
  onClick,
  className,
}: ChevronButtonProps) => (
  <Button
    variant="iconCircle"
    onClick={onClick}
    disabled={disabled}
    className={className}
  >
    {direction === "left" ? <ChevronLeft /> : <ChevronRight />}
  </Button>
);
