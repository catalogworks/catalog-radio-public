// Components
import { TextAnimate } from "@/components/magic-ui/TextAnimate";

export const HeroIntroSection = () => (
  <section className="z-10 w-full px-2 sm:px-10">
    <div className="mx-auto flex flex-col items-center justify-center">
      <TextAnimate
        animation="blurInUp"
        duration={0.4}
        as="h2"
        by="word"
        startOnView={true}
        once={true}
        delay={0.15}
        className="w-full text-balance text-center text-xl font-[450] text-foreground sm:text-2xl"
      >
        Share and earn more from your music
      </TextAnimate>
      <TextAnimate
        animation="blurInUp"
        duration={0.4}
        as="h2"
        by="word"
        startOnView={true}
        once={true}
        delay={0.15}
        className="w-full text-balance text-center text-xl font-[450] text-brand sm:text-2xl"
      >
        Every dollar and every fan stays with you
      </TextAnimate>
    </div>
  </section>
);
