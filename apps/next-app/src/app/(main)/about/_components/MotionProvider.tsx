"use client";

import { LazyMotion, domMax } from "motion/react";

interface MotionProviderProps {
  children: React.ReactNode;
}

export const MotionProvider = ({ children }: MotionProviderProps) => (
  <LazyMotion features={domMax}>{children}</LazyMotion>
);
