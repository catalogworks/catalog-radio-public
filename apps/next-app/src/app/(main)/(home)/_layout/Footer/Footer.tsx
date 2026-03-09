// Components
import { Text, textVariants } from "@/components/ui/Typography";
import { buttonVariants } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";
import { SpinnyLogo } from "@/components/Animated/SpinnyLogo";
import { MobileFooterLinks } from "./MobileFooterLinks";
import { CurrentYear } from "./CurrentYear";

// Utils
import { cn } from "@/utils/tailwind";

// Constants
import { ABOUT_LINKS, type AboutLinkTypes } from "@/constants/links";
const { ABOUT, HELP, PRIVACY, TERMS, BLOG, INSTAGRAM, X } = ABOUT_LINKS;

type FooterLinkProps = {
  href: string;
  text: AboutLinkTypes;
};

const FooterLink = ({ href, text }: FooterLinkProps) => (
  <Link
    href={href}
    target="_blank"
    passHref
    className={cn(
      textVariants({ variant: "caption" }),
      "w-fit text-muted-foreground hover:underline",
    )}
  >
    {text}
  </Link>
);

type IconLinkProps = { href: string; iconSrc: string; alt: AboutLinkTypes };

const IconLink = ({ href, iconSrc, alt }: IconLinkProps) => (
  <Link
    href={href}
    target="_blank"
    passHref
    draggable={false}
    className={buttonVariants({ variant: "icon", size: "iconSmall" })}
  >
    <Image
      src={iconSrc}
      alt={alt}
      width={20}
      height={20}
      draggable={false}
      className="h-5 w-5 select-none"
      style={{ objectFit: "contain" }}
    />
  </Link>
);

type FooterProps = { aboutPage?: boolean };

export const Footer = ({ aboutPage }: FooterProps) => (
  <section
    className={cn(
      "w-full px-6 py-6 sm:py-5 bg-background border-t border-border/50 ",
      aboutPage && "bg-transparent border-transparent",
    )}
  >
    <div className="mx-auto flex w-full max-w-[1972px] flex-col items-start justify-between gap-6 sm:flex-row sm:items-center sm:gap-12">
      <div className="flex shrink-0 items-center gap-3 sm:flex-row sm:gap-4">
        <SpinnyLogo size={60} />
        <div className="flex flex-col pt-[1px]">
          <Text variant="textSmall" className="text-foreground">
            Made for music
          </Text>
          <Text variant="textSmall" className="text-muted-foreground">
            © <CurrentYear /> - Catalog Records Inc.
          </Text>
        </div>
      </div>
      <div className="items:start flex w-full flex-col-reverse justify-end gap-4 sm:flex-row sm:items-center sm:gap-8">
        <div className="flex gap-6 max-sm:hidden">
          <FooterLink href={ABOUT.link} text={ABOUT.text} />
          <FooterLink href={HELP.link} text={HELP.text} />
          <FooterLink href={TERMS.link} text={TERMS.text} />
          <FooterLink href={PRIVACY.link} text={PRIVACY.text} />
        </div>
        <div className="flex flex-row gap-3">
          <IconLink href={BLOG.link} iconSrc={BLOG.iconSrc} alt={BLOG.text} />
          <IconLink
            href={INSTAGRAM.link}
            iconSrc={INSTAGRAM.iconSrc}
            alt={INSTAGRAM.text}
          />
          <IconLink href={X.link} iconSrc={X.iconSrc} alt={X.text} />
          <MobileFooterLinks />
        </div>
      </div>
    </div>
  </section>
);
