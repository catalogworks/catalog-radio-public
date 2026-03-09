// Components
import { Marquee } from "@/components/magic-ui/marquee";
import { Text } from "@/components/ui/Typography";
import { cn } from "@/utils/tailwind";
import Image from "next/image";

const Fade = ({ side }: { side: "left" | "right" }) => (
  <div
    className={cn(
      "pointer-events-none absolute top-0 z-10 h-full w-[51px] from-background to-transparent",
      side === "left"
        ? "left-[-1px] bg-gradient-to-r"
        : "right-[-1px] bg-gradient-to-l",
    )}
  />
);

const MARQUEE_ITEMS = ["Private", "Published", "Scheduled"];

export const ReleaseStatusMarquee = () => (
  <div className="relative flex h-full w-full max-w-full items-center justify-center overflow-hidden rounded-2xl">
    <Marquee className="w-full max-w-full [--duration:15s] [--gap:20px]">
      {MARQUEE_ITEMS.map((type) => (
        <div
          key={type}
          className="flex items-center justify-center gap-[10px] rounded-2xl border border-border bg-gradient-to-br from-white/10 via-white/5 to-transparent p-5 backdrop-blur-sm"
        >
          <Image
            src={`/assets/about/feature-cards/release-visibility/${type.toLowerCase()}.svg`}
            alt={type}
            width={24}
            height={24}
          />
          <Text className="text-center text-lg">{type}</Text>
        </div>
      ))}
    </Marquee>
    <Fade side="left" />
    <Fade side="right" />
  </div>
);
