"use client";

import { type RefObject, useRef, useMemo, useState, useEffect } from "react";
import {
  LazyMotion,
  domAnimation,
  domMax,
  type SpringOptions,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import * as m from "motion/react-m";

import { cn } from "@/utils/tailwind";
import { useHoverSpeed } from "@/hooks/useHoverMarqueeSpeed";

// Custom wrap function
const wrap = (min: number, max: number, value: number): number => {
  const range = max - min;
  return ((((value - min) % range) + range) % range) + min;
};

interface SimpleMarqueeProps {
  children: React.ReactNode; // The elements to be scrolled
  className?: string; // Additional CSS classes for the container
  direction?: "left" | "right" | "up" | "down"; // The direction of the marquee
  baseVelocity?: number; // The base velocity of the marquee in pixels per second
  easing?: (value: number) => number; // The easing function for the animation
  slowdownOnHover?: boolean; // Whether to slow down the animation on hover
  slowDownFactor?: number; // The factor to slow down the animation on hover
  slowDownSpringConfig?: SpringOptions; // The spring config for the slow down animation
  useScrollVelocity?: boolean; // Whether to use the scroll velocity to control the marquee speed
  scrollAwareDirection?: boolean; // Whether to adjust the direction based on the scroll direction
  scrollSpringConfig?: SpringOptions; // The spring config for the scroll velocity-based direction adjustment
  scrollContainer?: RefObject<HTMLElement> | HTMLElement | null; // The container to use for the scroll velocity
  repeat?: number; // The number of times to repeat the children.
  draggable?: boolean; // Whether to allow dragging of the marquee
  dragSensitivity?: number; // The sensitivity of the drag movement
  dragVelocityDecay?: number; // The decay of the drag velocity. This means how fast the velocity will gradually reduce to baseVelocity when we release the drag
  dragAwareDirection?: boolean; // Whether to adjust the direction based on the drag velocity
  dragAngle?: number; // The angle of the drag movement in degrees. This is useful if you eg. rotating your marquee by 45 degrees
  grabCursor?: boolean; // Whether to change the cursor to grabbing when dragging
}

export const SimpleMarquee = ({
  children,
  className,
  direction = "right",
  scrollContainer: _scrollContainer, // using window scroll to avoid hydration issues
  repeat = 3,
  draggable = false,
  dragAwareDirection = false,
  grabCursor = false,
}: SimpleMarqueeProps) => {
  const innerContainer = useRef<HTMLDivElement>(null);

  useHoverSpeed(innerContainer, 0.35);

  // Determine feature requirements based on props
  const needsDragFeatures = draggable || dragAwareDirection;
  const features = useMemo(
    () => (needsDragFeatures ? domMax : domAnimation),
    [needsDragFeatures],
  );
  // Determine if movement is horizontal or vertical.
  const isHorizontal = direction === "left" || direction === "right";

  return (
    <LazyMotion features={features} strict>
      <m.div
        className={cn(
          "flex",
          isHorizontal ? "flex-row" : "flex-col",
          className,
        )}
        style={{
          animation: `100s linear infinite marquee-x-${direction}`,
          willChange: "transform",
        }}
        ref={innerContainer}
      >
        {Array.from({ length: repeat }, (_, i) => i).map((i) => (
          <m.div
            key={i}
            className={cn(
              "shrink-0",
              isHorizontal && "flex",
              draggable && grabCursor && "cursor-grab",
            )}
            aria-hidden={i > 0}
          >
            {children}
          </m.div>
        ))}
      </m.div>
    </LazyMotion>
  );
};
