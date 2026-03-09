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

// Constants
import { ABOUT_LINKS } from "@/constants/links";
const { ABOUT, HELP, PRIVACY, TERMS } = ABOUT_LINKS;

export const MobileFooterLinks = () => (
  <DropdownMenu>
    <DropdownMenuTrigger className="outline-none ring-0 sm:hidden" asChild>
      <Button variant="icon" size="iconSmall">
        <Image
          src="/assets/icons/misc/three-dots-menu.svg"
          width={16}
          height={16}
          alt="Links"
          draggable={false}
        />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent className="w-32 px-1 py-1">
      {[ABOUT, HELP, TERMS, PRIVACY].map(({ text, link }) => (
        <Link href={link} key={text} target="_blank" passHref>
          <DropdownMenuItem>
            <Text variant="textTinyEmphasis" className="text-foreground-dim">
              {text}
            </Text>
          </DropdownMenuItem>
        </Link>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);
