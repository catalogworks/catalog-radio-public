"use client";

// Components
import Image from "next/image";

// Hooks
import { useInView } from "react-intersection-observer";
import { useEffect, useState } from "react";

const iconItems = [
  "/assets/about/feature-cards/flexible-control/control-1.svg",
  "/assets/about/feature-cards/flexible-control/control-2.svg",
  "/assets/about/feature-cards/flexible-control/control-3.svg",
  "/assets/about/feature-cards/flexible-control/control-4.svg",
  "/assets/about/feature-cards/flexible-control/control-5.svg",
];

const initPositions = iconItems.map(() => ({
  x: 50,
  y: 50,
  rotation: 0,
  opacity: 0,
}));

export const ScatteredIcons = () => {
  const { inView, ref } = useInView({ threshold: 0.3, triggerOnce: true });
  const [isAnimated, setIsAnimated] = useState(false);
  const [iconPositions, setIconPositions] =
    useState<
      Array<{ x: number; y: number; rotation: number; opacity: number }>
    >(initPositions);

  useEffect(() => {
    if (inView && !isAnimated) {
      const timer = setTimeout(() => {
        // Define consistent positions and rotations for the scattered icons layout
        const endPositions = [
          { x: 80, y: 12, rotation: 5, opacity: 1 }, // Top Right
          { x: 50, y: 50, rotation: 12, opacity: 1 }, // Center
          { x: 25, y: 5, rotation: -10, opacity: 1 }, // Top Left
          { x: 30, y: 100, rotation: -22, opacity: 1 }, // Bottom Left
          { x: 75, y: 95, rotation: -8, opacity: 1 }, // Bottom Right
        ];

        // Use predefined positions and rotations, cycling through them if we have more icons
        const scatteredPositions = iconItems.map(
          (_, i) => endPositions[i % endPositions.length],
        );

        setIconPositions(scatteredPositions);
        setIsAnimated(true);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [inView, isAnimated]);

  return (
    <div
      ref={ref}
      className="relative h-full w-full overflow-hidden rounded-2xl"
    >
      {iconItems.map((iconPath, index) => {
        const { x, y, opacity, rotation } = iconPositions[index];

        return (
          <div
            key={iconPath}
            className="absolute transition-all duration-1000 ease-out"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              opacity,
              transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
            }}
          >
            <div className="rounded-lg border border-border bg-gradient-to-br from-white/10 via-white/5 to-transparent p-8 shadow-lg transition-transform duration-300 sm:p-10">
              <Image
                src={iconPath}
                alt={`Control icon ${index + 1}`}
                width={36}
                height={36}
                draggable={false}
                className="min-h-9 min-w-9 select-none text-foreground"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
