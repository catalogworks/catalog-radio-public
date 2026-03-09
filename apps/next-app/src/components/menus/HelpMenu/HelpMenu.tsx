// Components
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/DropdownMenu";
import Link from "next/link";
import { HelpMenuTrigger } from "./HelpMenuTrigger";

// Constants
import { ABOUT_LINKS } from "@/constants/links";
const { HELP, FEEDBACK } = ABOUT_LINKS;

const MenuItem = ({ text, link }: { text: string; link: string }) => (
  <Link href={link} target="_blank" passHref>
    <DropdownMenuItem>{text}</DropdownMenuItem>
  </Link>
);

export const HelpMenu = () => (
  <DropdownMenu>
    <HelpMenuTrigger />
    <DropdownMenuContent className="mt-2" align="end">
      <MenuItem text={HELP.text} link={HELP.link} />
      <MenuItem text={FEEDBACK.text} link={FEEDBACK.link} />
    </DropdownMenuContent>
  </DropdownMenu>
);
