"use client";

// Components
import * as m from "motion/react-m";
import Link from "next/link";
import Image from "next/image";
// Hooks
import { useState, useEffect, useRef, forwardRef } from "react";

// Utils
import { cn } from "@/utils/tailwind";

// Types
import type { MarqueeItemType } from "./InteractiveMarquee";
import type { Variants } from "motion/react";

const variants: Variants = {
  initial: { y: "0px", x: "0px", scale: 1, opacity: 1 },
  hover: {
    y: "-12px",
    x: "-12px",
    scale: 1.05,
    transition: { duration: 0.15, ease: "easeOut" },
  },
  tap: {
    y: "4px",
    x: "4px",
    scale: 1,
    transition: { duration: 0.1, ease: "linear" },
  },
};
const textVariants: Variants = {
  initial: { opacity: 0 },
  hover: { opacity: 1, transition: { duration: 0.15, ease: "easeOut" } },
  tap: { opacity: 1, transition: { duration: 0.1, ease: "linear" } },
};

const imageVariants: Variants = {
  initial: { opacity: 1 },
  hover: {
    opacity: 0.45,
    transition: { duration: 0.15, ease: "easeOut" },
  },
  tap: { opacity: 0.45, transition: { duration: 0.1, ease: "linear" } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  initial: {
    opacity: 1,
    scale: 1,
    y: "0px",
    x: "0px",
    transition: {
      duration: 0.6, // Slower fade-in for smoother effect
      ease: "easeOut",
    },
  },
};

// Framer motion wrapped next/image component
const wrappedImage = forwardRef<
  HTMLImageElement,
  React.ComponentProps<typeof Image>
>(function imageWrapper(props, ref) {
  return <Image {...props} ref={ref} />;
});

const MotionImage = m.create(wrappedImage);

export const MarqueeItem = ({
  item,
  isMobile,
  onImageLoad,
  shadow = "off",
}: {
  item: MarqueeItemType;
  isMobile: boolean;
  onImageLoad?: (imageUrl: string) => void;
  shadow?: "on" | "off";
}) => {
  const [shouldLoad, setShouldLoad] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect(); // Stop observing once loaded
        }
      },
      { rootMargin: "200px" }, // Start loading 200px before entering viewport
    );

    if (itemRef.current) {
      observer.observe(itemRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleImageLoad = () => {
    if (onImageLoad) {
      onImageLoad(item.artworkSrc);
    }
  };

  const content = (
    <m.div
      ref={itemRef}
      className={cn(
        "relative mx-2 flex h-50 w-50 transform-gpu flex-col overflow-hidden sm:mx-3 sm:h-100 sm:w-100 md:mx-4",
        shadow === "on" && "shadow-md shadow-white/20",
      )}
      initial="hidden"
      animate="initial"
      whileHover={isMobile ? "initial" : "hover"}
      whileTap={isMobile ? "initial" : "tap"}
      variants={{ ...variants, ...itemVariants }}
    >
      {/* Only show text overlay on desktop */}
      {!isMobile && (
        <m.div
          className="flex h-full flex-col items-start justify-end p-2 leading-tight sm:p-2.5 md:p-3"
          variants={textVariants}
        >
          <h3 className="z-30 text-lg font-medium text-foreground">
            {item.title}
          </h3>
          <p className="z-30 text-lg text-foreground-dim">
            {item.creator?.name}
          </p>
        </m.div>
      )}
      {shouldLoad && (
        <MotionImage
          src={item.artworkSrc}
          alt={`${item.title} by ${item.creator?.name}`}
          draggable={false}
          className={cn("absolute h-full w-full object-cover")}
          onLoad={handleImageLoad}
          width={item.artworkWidth ?? 500}
          height={item.artworkHeight ?? 500}
          variants={isMobile ? { initial: { opacity: 1 } } : imageVariants}
        />
      )}
    </m.div>
  );

  // Only wrap in Link on desktop
  return isMobile ? (
    content
  ) : (
    <Link href={item.path} passHref draggable={false}>
      {content}
    </Link>
  );
};
