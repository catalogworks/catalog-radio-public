// Components
import { Button } from "@/components/ui/Button";

type LoginButtonProps = {
  onClick: () => void;
  variant?: "brand" | "outline";
  size?: "sm" | "lg";
  text?: string;
  className?: string;
};

export const LoginButton = ({
  onClick,
  variant = "brand",
  size = "sm",
  text = "Log in",
  className,
}: LoginButtonProps) => {
  return (
    <Button
      variant={variant}
      size={size}
      onClick={onClick}
      className={className}
    >
      {text}
    </Button>
  );
};
