// Components
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/utils/tailwind";
import Image from "next/image";

// Hooks
import { useState } from "react";

type RecordArtworkProps = { src: string; alt: string };

export const RecordArtwork = ({ src, alt }: RecordArtworkProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  return (
    <div className="relative h-10 w-10 rounded-lg bg-background/50">
      <Image
        src={src}
        width={40}
        height={40}
        alt={alt}
        onLoad={() => setIsLoaded(true)}
        draggable={false}
        className={cn(
          "aspect-square select-none rounded-md object-cover",
          isLoaded ? "opacity-100" : "opacity-0",
        )}
      />
      {!isLoaded && (
        // wrapping div is needed to show the skeleton while loading the artwork
        <div className="absolute left-0 top-0 z-10 h-10 w-10">
          <Skeleton className="h-full w-full rounded-md" />
        </div>
      )}
    </div>
  );
};
