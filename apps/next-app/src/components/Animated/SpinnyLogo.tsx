"use client";

// Utils
import { getFilebaseUrl } from "@/utils/links";
import { cn } from "@/utils/tailwind";

// Hooks
import { useIsSafari } from "@/hooks/useIsSafari";

type SpinnyLogoProps = {
  size: number;
  className?: string;
  style?: React.CSSProperties;
};

// stored in filebase: https://console.filebase.com/buckets/catalog-prod/prod/about%20page/
const SAFARI_SRC = getFilebaseUrl(
  "QmZHnWET179eLaemGUiAnuuFycD6YXix3AupJBZjaLRdk3", // gif
);
const DEFAULT_SRC = getFilebaseUrl(
  "QmXHxJGMkWqeUFB5NLQAEd7t8bz8nT3Ryy67sLTWAAXocE",
);

export const SpinnyLogo = ({ size, className, style }: SpinnyLogoProps) => {
  const isSafari = useIsSafari();

  if (isSafari === undefined) return null; // prevent hydration mismatch: only render after browser is detected

  const src = isSafari ? SAFARI_SRC : DEFAULT_SRC;

  // note: safari uses a gif
  return isSafari ? (
    <img
      src={src}
      aria-label="3D Catalog logo"
      width={size}
      height={size}
      draggable={false}
      className={cn("select-none", className)}
      style={style}
    />
  ) : (
    <video
      src={src}
      aria-label="3D Catalog logo"
      width={size}
      height={size}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      draggable={false}
      className={cn("select-none", className)}
      style={style}
    />
  );
};
