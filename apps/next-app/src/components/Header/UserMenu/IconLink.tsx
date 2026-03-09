// Components
import Link from "next/link";
import { LinerNotes } from "@/components/icons/logos/LinerNotes";
import { Instagram } from "@/components/icons/logos/Instagram";
import { X } from "@/components/icons/logos/X";

// Utils
import { cn } from "@/utils/tailwind";

// Types
import { ABOUT_LINKS, type AboutLinkTypes } from "@/constants/links";

type IconLinkProps = {
  href: string;
  type: AboutLinkTypes;
  className?: string;
  size?: number;
};

export const IconLink = ({
  href,
  type,
  className,
  size = 16,
}: IconLinkProps) => (
  <Link href={href} target="_blank">
    {getIcon(type, size, className)}
  </Link>
);

const getIcon = (type: AboutLinkTypes, size: number, className?: string) => {
  switch (type) {
    case ABOUT_LINKS.X.text:
      return (
        <X
          size={size}
          color="var(--palette-muted-foreground)"
          className={cn("opacity-50 hover:opacity-100", className)}
        />
      );
    case ABOUT_LINKS.INSTAGRAM.text:
      return (
        <Instagram
          size={size}
          color="var(--palette-muted-foreground)"
          className={cn("opacity-50 hover:opacity-100", className)}
        />
      );
    case ABOUT_LINKS.BLOG.text:
      return (
        <LinerNotes
          size={size}
          color="var(--palette-muted-foreground)"
          className={cn("opacity-50 hover:opacity-100", className)}
        />
      );
    default:
      return null;
  }
};
