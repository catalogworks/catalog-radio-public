"use client";

// Components
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";

// Utils
import { getIconForLinkType, removeHttp } from "@/utils/links";

// Types
import type { UserProfile } from "@/types/selectors";

type MobileLinksProps = { links: UserProfile["links"] };

export const MobileLinks = ({ links }: MobileLinksProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="outline-none ring-0 xs:hidden" asChild>
        <Button variant="iconGhost" size="iconSmall">
          <Image
            src="/assets/icons/misc/three-dots-menu.svg"
            width={20}
            height={20}
            alt="Links"
            draggable={false}
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="mr-4 mt-2 w-60 rounded-lg bg-background px-1 py-1">
        {links.map(({ id, url, type }) => (
          <Link href={url} key={id} target="_blank" passHref>
            <DropdownMenuItem key={id} className="flex h-12 items-center gap-2">
              <Image
                src={getIconForLinkType(type)}
                alt={type}
                width={24}
                height={24}
                draggable={false}
                className="select-none"
              />
              <Text variant="textSmallEmphasis" className="truncate">
                {removeHttp(url).replace(/^www\./, "")}
              </Text>
            </DropdownMenuItem>
          </Link>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
