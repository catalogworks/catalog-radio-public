// Components
import { DropdownMenuTrigger } from "@/components/ui/DropdownMenu";
import Image from "next/image";

export const HelpMenuTrigger = () => (
  <DropdownMenuTrigger className="fixed right-4 top-20 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full hover:opacity-70 focus:outline-none">
    <Image
      src="/assets/icons/misc/help-circle.svg"
      alt="Help"
      width={24}
      height={24}
    />
  </DropdownMenuTrigger>
);
