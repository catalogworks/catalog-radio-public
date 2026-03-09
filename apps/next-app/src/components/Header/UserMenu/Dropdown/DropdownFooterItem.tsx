// Components
import { IconLink } from "@/components/Header/UserMenu/IconLink";
import { DropdownMenuItem } from "@/components/ui/DropdownMenu";
import { FooterLinkItem } from "../FooterLinkItem";

// Hooks
import { useRouter } from "next/navigation";

// Types
import type { AboutLinkTypes } from "@/constants/links";

type DropdownFooterTextLinkProps = {
  href: string;
  text: string;
  external?: boolean;
};

export const DropdownFooterTextLink = ({
  href,
  text,
  external = false,
}: DropdownFooterTextLinkProps) => {
  const router = useRouter();

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      if (external) {
        window.open(href, "_blank");
      } else {
        router.push(href);
      }
    }
  };

  return (
    <DropdownMenuItem
      className="group m-0 h-min w-min p-0 focus:bg-transparent"
      onKeyDown={handleKeyDown}
    >
      <FooterLinkItem
        href={href}
        text={text}
        className="leading-none"
        groupClassName="group-data-[highlighted]:text-[var(--palette-primary)] group-data-[highlighted]:underline"
        external={external}
      />
    </DropdownMenuItem>
  );
};

type DropdownFooterIconLinkProps = {
  href: string;
  type: AboutLinkTypes;
};

export const DropdownFooterIconLink = ({
  href,
  type,
}: DropdownFooterIconLinkProps) => {
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      window.open(href, "_blank");
    }
  };

  return (
    <DropdownMenuItem
      className="group m-0 h-min p-0 focus:bg-transparent"
      onKeyDown={handleKeyDown}
    >
      <IconLink
        href={href}
        type={type}
        className="group-data-[highlighted]:opacity-100"
      />
    </DropdownMenuItem>
  );
};
