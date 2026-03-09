// Components
import Link from "next/link";

// Utils
import { cn } from "@/utils/tailwind";

export const FooterLinkItem = ({
  href,
  text,
  external = false,
  className,
  groupClassName,
  onClick,
}: {
  href: string;
  text: string;
  external?: boolean;
  className?: string;
  groupClassName?: string;
  onClick?: () => void;
}) => (
  <Link
    className={cn(
      "text-xs text-medium text-[var(--palette-muted-foreground)] hover:underline",
      groupClassName,
      className,
    )}
    href={href}
    target={external ? "_blank" : undefined}
    onClick={onClick}
  >
    {text}
  </Link>
);
