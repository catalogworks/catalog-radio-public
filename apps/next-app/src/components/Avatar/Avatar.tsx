"use client";

// Components
import {
  Avatar as ShadcnAvatar,
  AvatarFallback,
  AvatarImage,
} from "../ui/Avatar";
import { Skeleton } from "../ui/Skeleton";

// Hooks
import { useEffect, useState } from "react";

// Utils
import { generateGradient } from "@catalogworks/c2-deterministic-gradient/common";
import { getOptimizedImageUrl } from "@/utils/images";

// Constants
import { AVATAR_GRADIENT_PALETTE } from "@/constants/colors";
import { AVATAR_SIZE_MAP, type AvatarSize } from "@/constants/ui";

type AvatarProps = {
  userId: string;
  username: string | null | undefined;
  src?: string | null;
  size?: AvatarSize;
  className?: string;
};

export const Avatar = ({
  userId,
  username,
  src, // this shouldn't be optimized since this component handles image optimization
  size = "sm",
  className,
}: AvatarProps) => {
  const [gradient, setGradient] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  // generates a gradient if no image is provided
  useEffect(() => {
    const getGradient = async () => {
      try {
        const userGradient = await generateGradient(
          userId,
          "radial",
          AVATAR_GRADIENT_PALETTE,
        );
        setGradient(userGradient);
      } catch (error) {
        console.error("Error generating gradient:", error);
        setGradient(null);
      }
    };
    if (!src || imageError) getGradient();
  }, [userId, src, imageError]);

  const optimizedSrc = getOptimizedImageUrl({
    imageUri: src,
    isAvatar: true,
    options: {
      width: AVATAR_SIZE_MAP[size],
      height: AVATAR_SIZE_MAP[size],
    },
  });

  return (
    <ShadcnAvatar className={className} size={size}>
      {optimizedSrc && (
        <AvatarImage
          src={optimizedSrc}
          alt={`${username}'s avatar`}
          draggable={false}
          onError={() => setImageError(true)}
          className="relative left-0 top-0 rounded-full"
        />
      )}
      <AvatarFallback asChild>
        {(!optimizedSrc || imageError) && gradient ? (
          <div style={{ background: gradient }} />
        ) : (
          <Skeleton className="h-full w-full rounded-full" />
        )}
      </AvatarFallback>
    </ShadcnAvatar>
  );
};
