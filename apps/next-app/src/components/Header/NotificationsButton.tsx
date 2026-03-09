"use client";

// Components
import { buttonVariants } from "@/components/ui/Button";
import { textVariants } from "../ui/Typography";
import { Skeleton } from "../ui/Skeleton";
import Link from "next/link";

// Hooks
import { useNotificationsCount } from "@/hooks/useNotificationsCount";
import { useUser } from "@/store/UserContext";

// Utils
import { cn } from "@/utils/tailwind";

export const NotificationsButton = () => {
  const { userId, jwt } = useUser();
  const { count, isLoading, isError } = useNotificationsCount({ userId, jwt });

  if (isLoading) return <Skeleton className="h-7 w-7 rounded-md" />;

  return (
    <Link
      href="/notifications"
      className={cn(
        buttonVariants({ variant: "iconCircle" }),
        textVariants({ variant: "text" }),
        "w-7 h-7 !max-w-7 !max-h-7 bg-transparent border-brand text-brand border-[1px] rounded-md text-sm",
        (!count || isError) &&
          "border-[var(--palette-muted)] text-[var(--palette-muted-foreground)]",
      )}
    >
      {count ? Math.min(count, 99) : 0}
    </Link>
  );
};
