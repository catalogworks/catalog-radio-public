// Components
import { buttonVariants } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";
import { MobileLinks } from "./MobileLinks";

// Utils
import { getIconForLinkType } from "@/utils/links";

// Types
import type { UserProfile } from "@/types/selectors";
import { ProfileLink } from "@/types/users";

const orderProfileLinks = (links: UserProfile["links"]) => {
  const linkOrder = Object.values(ProfileLink);

  return [...links].sort((a, b) => {
    const indexA = linkOrder.indexOf(a.type as unknown as ProfileLink);
    const indexB = linkOrder.indexOf(b.type as unknown as ProfileLink);

    // Place unknown types at the end
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;

    return indexA - indexB;
  });
};

type LinksProps = { links: UserProfile["links"] };

export const Links = ({ links }: LinksProps) => {
  const orderedLinks = orderProfileLinks(links);
  return (
    <>
      {/* desktop */}
      <div className="hidden items-center gap-3 xs:flex">
        {orderedLinks.map((link) => (
          <Link
            key={link.id}
            href={link.url}
            target="_blank"
            className={buttonVariants({ variant: "icon", size: "iconSmall" })}
          >
            <Image
              src={getIconForLinkType(link.type)}
              alt={link.type}
              width={20}
              height={20}
              draggable={false}
            />
          </Link>
        ))}
      </div>
      {/* mobile */}
      {!!links.length && <MobileLinks links={orderedLinks} />}
    </>
  );
};
