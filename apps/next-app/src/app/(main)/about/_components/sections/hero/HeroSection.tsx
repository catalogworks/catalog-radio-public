// Components
import { TextAnimate } from "@/components/magic-ui/TextAnimate";
import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/utils/tailwind";
import { Suspense } from "react";
import Link from "next/link";
import { CreateAccountButton } from "../../CreateAccountButton";
import { SpinnyLogo } from "@/components/Animated/SpinnyLogo";
import { ChevronScrollButton } from "./ChevronScrollButton";
import { InteractiveMarquee } from "./InteractiveMarquee";

// Constants
import { ABOUT_LINKS } from "@/constants/links";
const { BLOG, INSTAGRAM, X } = ABOUT_LINKS;

type AnimatedHeadingProps = { delay: number; text: string };

const AnimatedHeading = ({ delay, text }: AnimatedHeadingProps) => (
  <TextAnimate
    animation="blurInUp"
    duration={0.3}
    as="h1"
    by="word"
    startOnView={false}
    delay={delay}
    className="animate-fade-in-slow text-balance text-left !text-[24px] font-[450] text-foreground opacity-0 xs:!text-[32px] sm:text-left sm:leading-8 md:!text-[40px] lg:leading-10"
  >
    {text}
  </TextAnimate>
);

type AnimatedLinkProps = { href: string; text: string; delay: number };

const AnimatedLink = ({ href, text, delay }: AnimatedLinkProps) => (
  <Link
    href={href}
    target="_blank"
    className="animate-fade-in-slow text-lg font-medium text-foreground-dim opacity-0 transition-colors duration-200 hover:underline"
    style={{ animationDelay: `${delay}ms` }}
  >
    {text}
  </Link>
);

export const HeroSection = () => (
  <section className="relative inset-0 z-0 mx-auto flex h-svh w-full items-end justify-center overflow-visible">
    {/* // TODO — add fallback */}
    <Suspense>
      <InteractiveMarquee />
    </Suspense>
    <div className="relative flex w-full flex-col items-start justify-center gap-6 p-6 sm:gap-8 sm:px-10 sm:py-14 lg:px-[68px] xl:max-w-[2108px]">
      {/* desktop */}
      <div className="flex flex-col items-start pt-0 sm:flex sm:space-y-2">
        <SpinnyLogo
          size={120}
          className="mb-6 h-14 w-auto animate-fade-in-slow opacity-0 sm:mb-8 sm:h-19 sm:w-auto"
          style={{ animationDelay: "200ms" }}
        />
        <AnimatedHeading delay={0.8} text="The simplest way to share and" />
        <AnimatedHeading delay={1.1} text="support independent music" />
      </div>
      <div className="flex w-full items-center justify-center sm:justify-between">
        <div className="z-50 flex grow flex-row items-center gap-6 sm:flex-row">
          <CreateAccountButton useFancyStyles />
          <Link
            href="/home"
            className={cn(
              buttonVariants({
                variant: "textSecondary",
                widthMode: "constrained",
              }),
              "animate-fade-in-slow text-lg opacity-0",
            )}
            style={{
              animationDelay: "3400ms",
              transition:
                "transform 150ms ease-in-out, scale 150ms ease-in-out",
            }}
          >
            Listen
          </Link>
        </div>
        <div className="hidden gap-6 sm:flex">
          <AnimatedLink href={BLOG.link} text="Liner Notes" delay={3600} />
          <AnimatedLink href={INSTAGRAM.link} text="IG" delay={3800} />
          <AnimatedLink href={X.link} text="X" delay={4000} />
        </div>
      </div>
    </div>
    <ChevronScrollButton />
  </section>
);
