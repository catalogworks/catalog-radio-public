"use client";

// Components
import { Text } from "@/components/ui/Typography";
import { cn } from "@/utils/tailwind";

// Hooks
import { usePlayer } from "@/store/MusicPlayerContext";

interface PageBannerProps {
  text: string;
  icon?: React.ReactNode;
}

export const PageBanner = ({ text, icon }: PageBannerProps) => {
  const { player } = usePlayer();
  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-9 z-50 mx-auto flex w-fit max-w-[90vw] items-center justify-center gap-3 rounded-4xl border border-[var(--palette-border)] bg-[var(--palette-card)] px-8 py-4 sm:max-w-[50vw] text-[var(--palette-foreground)]",
        player.track && "bottom-25",
      )}
    >
      {icon}
      <Text className="text-sm">{text}</Text>
    </div>
  );
};
