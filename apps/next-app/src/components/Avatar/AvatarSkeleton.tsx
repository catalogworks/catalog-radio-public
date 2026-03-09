import { Skeleton } from "../ui/Skeleton";

export const AvatarSkeleton = ({ size = 32 }: { size?: number }) => (
  <Skeleton className={`h-[${size}px] w-[${size}px] rounded-full`} />
);
