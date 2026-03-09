"use client";

import { useTrail, useSpringRef, animated } from "@react-spring/web";
import { useEffect, useState, useRef } from "react";

export const LoadingDots = () => {
  const [mounted, isMounted] = useState(false);
  const api = useSpringRef();
  const keepAnimating = useRef(true); // Ref to control the animation loop

  const numDots = 3;
  const waveDuration = 1500; // Duration of one wave cycle in milliseconds

  const [trails, ref] = useTrail(
    numDots,
    (index) => ({
      ref: api,
      from: { y: 0 },
      to: async (next) => {
        while (keepAnimating.current) {
          const startTime = performance.now();
          while (
            performance.now() - startTime <= waveDuration &&
            keepAnimating.current
          ) {
            const time = (performance.now() - startTime) / waveDuration;
            await next({
              y: Math.sin(time * Math.PI * 2 + index * 0.5) * 5 - 5, // Sine function for wave effect
              immediate: true,
            });
          }
        }
      },
    }),
    [],
  );

  useEffect(() => {
    isMounted(true);
    return () => {
      keepAnimating.current = false; // Stop animation when component unmounts
      ref.stop(); // Stop the React Spring animation
    };
  }, [ref]);

  useEffect(() => {
    if (mounted) {
      ref.start();
    }
  }, [ref, mounted]);

  return (
    <div className="inline-flex">
      {trails.map((props, idx) => (
        // @ts-ignore
        <animated.div
          style={props}
          key={`dot-${
            // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
            idx
          }`}
        >
          <span style={{ color: "#FAFAFA" }} className="tracking-0.1">
            .
          </span>
        </animated.div>
      ))}
    </div>
  );
};
