"use client";

// Components
import Image from "next/image";

// Hooks
import { useState } from "react";

// Utils
import { cn } from "@/utils/tailwind";

interface ArtworkImageProps {
  src: string;
  alt: string;
}

export const ArtworkImage = ({ src, alt }: ArtworkImageProps) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <Image
      src={src}
      alt={alt}
      className={cn(
        "select-none object-cover transition-opacity duration-350",
        isLoaded ? "opacity-100" : "opacity-0",
      )}
      draggable={false}
      fill
      priority
      onLoad={() => setIsLoaded(true)}
    />
  );
};
