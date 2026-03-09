"use client";

// Components
import { AnimatedList } from "@/components/magic-ui/AnimatedList";
import Image from "next/image";

// Hooks
import { useInView } from "react-intersection-observer";

// Utils
import { getOptimizedImageUrl } from "@/utils/images";

// Constants
import { TEAM_ANIMATED_LIST } from "@/constants/about";

type AnimatedItemProps = { name: string; avatarSrc: string };

const AnimatedItem = ({ name, avatarSrc }: AnimatedItemProps) => (
  <div className="flex items-center justify-between rounded-lg border border-border bg-gradient-to-b from-white/10 via-white/5 to-card/50 px-4 py-4 font-[450] text-foreground sm:py-5">
    <div className="flex items-center gap-3">
      <div className="h-6 w-6 flex-shrink-0 overflow-hidden rounded-full">
        <Image
          src={avatarSrc}
          alt={name}
          width={24}
          height={24}
          draggable={false}
          className="h-full w-full select-none object-cover"
        />
      </div>
      {name}
    </div>
    <Image
      src="/assets/icons/misc/mail.svg"
      alt="User"
      width={24}
      height={24}
      draggable={false}
      className="select-none"
    />
  </div>
);

export const ExportEmailsAnimation = () => {
  const { inView, ref } = useInView({ threshold: 0.3, triggerOnce: true });

  return (
    <div ref={ref} className="h-full w-full rounded-2xl">
      {inView && (
        <AnimatedList className="h-full items-center gap-2 overflow-hidden px-6 pt-15 sm:gap-3 sm:px-10 md:px-20">
          {TEAM_ANIMATED_LIST.map(({ userId, name, avatarUri }) => (
            <AnimatedItem
              key={userId}
              avatarSrc={getOptimizedImageUrl({
                imageUri: avatarUri,
                isAvatar: true,
                options: { width: 24, height: 24 },
              })}
              name={name}
            />
          ))}
          <div className="mx-auto flex w-fit items-center justify-center gap-1 rounded-2xl bg-card px-4 py-3 font-medium text-foreground">
            <Image
              src="/assets/icons/misc/download.svg"
              alt="User"
              width={24}
              height={24}
            />
            Export fan list
          </div>
        </AnimatedList>
      )}
    </div>
  );
};
