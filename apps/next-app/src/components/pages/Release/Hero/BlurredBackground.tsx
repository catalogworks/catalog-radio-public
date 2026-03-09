"use client";

// Components
import Image from "next/image";
import { cn } from "@/utils/tailwind";

// Hooks
import { useEffect, useState } from "react";

// Types
import { BLUR_AMOUNT } from "@/types/color";

interface BlurredBackgroundProps {
  src: string;
  blurAmount?: BLUR_AMOUNT;
}

export const BlurredBackground = ({
  src,
  blurAmount = BLUR_AMOUNT.FULL,
}: BlurredBackgroundProps) => {
  const [isLoaded, setIsLoaded] = useState(false);

  // set blur on mount
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--hero-artwork-blur", blurAmount);

    return () => {
      root.style.removeProperty("--hero-artwork-blur");
    };
  }, [blurAmount]);

  return (
    // container div needed to prevent opacity tint on custom palettes
    <div className="absolute inset-0 z-[-1] bg-background">
      <Image
        id="release-background-image"
        src={src}
        alt="Blurred release artwork background"
        className={cn(
          "relative hidden select-none object-cover duration-350 2xs:inline transition ease-in-out",
          isLoaded ? "opacity-30" : "opacity-0",
        )}
        style={{ filter: "blur(var(--hero-artwork-blur))" }}
        draggable={false}
        fill
        priority
        sizes="100vw"
        onLoad={() => setIsLoaded(true)}
      />
    </div>
  );
};
