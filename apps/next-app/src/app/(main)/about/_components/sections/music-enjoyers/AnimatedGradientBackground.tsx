import { cn } from "@/utils/tailwind";

const GradientShape = ({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) => (
  <div
    className={cn(
      "h-50 w-50 shrink-1 overflow-hidden bg-gradient-to-br mix-blend-multiply blur-xl",
      className,
    )}
    style={{
      maskSize: "contain",
      maskRepeat: "no-repeat",
      maskPosition: "center",
      WebkitMaskSize: "contain",
      WebkitMaskRepeat: "no-repeat",
      WebkitMaskPosition: "center",
      ...style,
    }}
  />
);

export const AnimatedGradientBackground = () => (
  <div className="absolute left-1/2 top-1/2 grid h-full w-full -translate-x-1/2 -translate-y-1/2 grid-cols-2 grid-rows-2 gap-1 p-4 opacity-40 sm:w-[500px]">
    <GradientShape
      className="gradient-float-medium -rotate-45 from-[#7DB366]/90 to-[#7DB366]/0"
      style={{
        maskImage: "url('/assets/about/music-enjoyers/music-note.svg')",
        WebkitMaskImage: "url('/assets/about/music-enjoyers/music-note.svg')",
      }}
    />
    <GradientShape
      className="gradient-float-slow rotate-12 from-brand/90 to-brand/0"
      style={{
        maskImage: "url('/assets/about/music-enjoyers/heart.svg')",
        WebkitMaskImage: "url('/assets/about/music-enjoyers/heart.svg')",
      }}
    />
    <GradientShape
      className="gradient-float-slow-reverse -rotate-[60deg] from-[#9B85B7]/90 to-[#9B85B7]/0"
      style={{
        maskImage: "url('/assets/about/music-enjoyers/play.svg')",
        WebkitMaskImage: "url('/assets/about/music-enjoyers/play.svg')",
      }}
    />
    <GradientShape
      className="gradient-float-medium rotate-[30deg] from-[#7A95C2]/90 to-[#7A95C2]/0"
      style={{
        maskImage: "url('/assets/about/music-enjoyers/ascii-smiley.svg')",
        WebkitMaskImage: "url('/assets/about/music-enjoyers/ascii-smiley.svg')",
      }}
    />
  </div>
);
