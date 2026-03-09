import { cn } from "@/utils/tailwind";

type CollectionContainerProps = {
  children: React.ReactNode;
  className?: string;
};

export const CollectionContainer = ({
  children,
  className,
}: CollectionContainerProps) => (
  <div
    className={cn(
      "relative z-10 flex min-w-80 max-w-100 flex-col gap-1 rounded-2xl border border-border bg-gradient-to-b from-[#242424] via-[#202020] to-[#242424] p-2 shadow-[inset_0_1px_6px_rgba(0,0,0,0.15),inset_0_-1px_1px_rgba(255,255,255,0.02)]",
      className,
    )}
  >
    {children}
  </div>
);
