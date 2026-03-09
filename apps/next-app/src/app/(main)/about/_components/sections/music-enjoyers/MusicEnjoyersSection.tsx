// Components
import { TextAnimate } from "@/components/magic-ui/TextAnimate";
import { AnimatedGradientBackground } from "./AnimatedGradientBackground";

const benefits = [
  "Discover music you can't find elsewhere",
  "Support the artists and music you care about",
  "Get paid when music you share is supported",
  "Own original files of your favorite records",
  "Unlimited streaming for supporters",
];

export const MusicEnjoyersSection = () => (
  <section className="relative z-10 w-full px-4 py-20 sm:px-10">
    <AnimatedGradientBackground />
    <div className="relative z-10 mx-auto flex -translate-y-8 flex-col items-center justify-center space-y-3">
      <div className="flex flex-col items-center justify-center space-y-2">
        <TextAnimate
          animation="blurInUp"
          duration={0.4}
          as="p"
          by="word"
          startOnView={true}
          once={true}
          delay={0.15}
          className="mb-3 w-full max-w-[550px] text-balance text-center text-2xl font-[450] text-brand sm:text-3xl"
        >
          For music enjoyers
        </TextAnimate>
      </div>

      <div className="flex flex-col items-center justify-center space-y-2">
        {benefits.map((benefit, index) => (
          <TextAnimate
            key={benefit}
            animation="blurInUp"
            duration={0.4}
            as="p"
            by="word"
            startOnView={true}
            once={true}
            delay={0.15 + index * 0.2}
            className="w-full max-w-[550px] text-balance text-center text-xl text-foreground sm:pb-2 sm:text-2xl"
          >
            {benefit}
          </TextAnimate>
        ))}
      </div>
    </div>
  </section>
);
