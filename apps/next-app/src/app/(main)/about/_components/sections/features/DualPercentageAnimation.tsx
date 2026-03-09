"use client";

// Components
import NumberFlow from "@number-flow/react";
import * as m from "motion/react-m";

// Hooks
import { useInView } from "react-intersection-observer";
import { useEffect, useState } from "react";

export const DualPercentageAnimation = () => {
  const { ref, inView } = useInView({ threshold: 0.3, triggerOnce: true });

  const [ourValue, setOurValue] = useState(12);
  const [competitorValue, setCompetitorValue] = useState(0);

  useEffect(() => {
    if (inView) {
      const timer = setTimeout(() => {
        setOurValue(100);
        setTimeout(() => setCompetitorValue(85), 150); // Slight stagger for competitor value
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [inView]);

  // Calculate dynamic heights based on percentage values
  const baseHeight = 240; // Base height in pixels
  const maxValue = Math.max(ourValue, competitorValue) || 100;
  const ourHeight = (ourValue / maxValue) * baseHeight;
  const competitorHeight = (competitorValue / maxValue) * baseHeight - 20;

  return (
    <div
      ref={ref}
      className="flex h-full w-full items-end justify-center gap-4 rounded-2xl px-6 sm:px-10 md:px-20"
    >
      {/* Competitor card - muted with diagonal stripes */}
      <div className="flex w-full flex-col items-center">
        <m.div
          initial={{ height: 0 }}
          animate={{ height: inView ? `${competitorHeight}px` : 0 }}
          transition={{ duration: 2, delay: 0.2, ease: "easeOut" }}
          className="relative w-full overflow-hidden rounded-t-3xl bg-card p-2"
        >
          {/* Diagonal stripes pattern */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-background/50 to-background/20"
            style={{
              backgroundImage: `repeating-linear-gradient(
                45deg,
                rgba(255,255,255,0.1) 0px,
                rgba(0,0,0,0) 2px,
                transparent 2px,
                transparent 12px
              )`,
            }}
          />

          {/* Percentage badge */}
          <div className="relative z-10 flex w-full items-center justify-center gap-2 rounded-3xl bg-background px-3 py-4">
            <NumberFlow
              value={competitorValue}
              suffix="%"
              transformTiming={{ duration: 2000, easing: "ease-out" }}
              spinTiming={{ duration: 2000, easing: "ease-out" }}
              className="!font-semibold text-muted-foreground"
            />
          </div>
        </m.div>
      </div>

      {/* Our card - highlighted in brand color */}
      <div className="flex w-full flex-col items-center">
        <m.div
          className="relative w-full overflow-hidden rounded-t-[2rem] bg-brand p-2"
          initial={{ height: 0 }}
          animate={{ height: inView ? `${ourHeight}px` : 0 }}
          transition={{ duration: 3, delay: 0.35, ease: "easeOut" }}
        >
          {/* Percentage badge */}
          <div className="flex w-full items-center justify-center gap-2 rounded-full bg-background px-3 py-4">
            <NumberFlow
              value={ourValue}
              suffix="%"
              transformTiming={{ duration: 3000, easing: "ease-out" }}
              spinTiming={{ duration: 3000, easing: "ease-out" }}
              className="!font-semibold text-brand"
            />
          </div>
        </m.div>
      </div>
    </div>
  );
};
