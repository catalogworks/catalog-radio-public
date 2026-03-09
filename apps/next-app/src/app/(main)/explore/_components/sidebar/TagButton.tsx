"use client";

// Components
import { SidebarMenuButton } from "@/components/ui/Sidebar";
import { Separator } from "@/components/ui/Separator";
import Link from "next/link";

// Hooks
import { useIsMobileDevice } from "@/hooks/useIsMobileDevice";
import { useCallback, useEffect, useRef } from "react";
import { useSidebar } from "@/components/ui/Sidebar";
import { useRouter } from "next/navigation";

type TagButtonProps = {
  label: string;
  count: number;
  href: string;
  isActive: boolean;
  className?: string;
};

export const TagButton = ({
  label,
  count,
  href,
  isActive,
  className,
}: TagButtonProps) => {
  const { setOpenMobile } = useSidebar();
  const isMobile = useIsMobileDevice();
  const router = useRouter();

  /** ---- Prefetch on first time element enters viewport ---- */
  const ref = useRef<HTMLAnchorElement | null>(null);

  /** ---- Debounce prefetch on desktop --- */
  const hoverTimer = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = useCallback(() => {
    // Only start the timer if one isn’t already running
    if (!hoverTimer.current) {
      hoverTimer.current = setTimeout(() => {
        router.prefetch(href);
        hoverTimer.current = null; // clear ref once it fires
      }, 250);
    }
  }, [router, href]);

  const handleMouseLeave = useCallback(() => {
    // Cancel the pending prefetch if the pointer leaves early
    if (hoverTimer.current) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isMobile) {
      return;
    }
    const el = ref.current;
    if (!el) return;

    // Skip if already prefetched (helps during hot reloads and fast navs)
    let prefetched = false;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !prefetched) {
          router.prefetch(href);
          prefetched = true;
          io.disconnect(); // clean up – we only need it once
        }
      },
      {
        rootMargin: "200px", // start a bit before it fully enters view
      },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [isMobile, href, router]);

  /** ---- Hide sidebar on mobile tap ---- */
  const handleClick = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <SidebarMenuButton
      asChild
      isActive={isActive}
      className={className}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link href={href} ref={ref}>
        <span className="flex items-center gap-2 text-sm">
          {label}
          <Separator
            orientation="vertical"
            className="h-[10px] bg-muted-foreground/60"
          />
          <span className="text-muted-foreground/60">{count}</span>
        </span>
      </Link>
    </SidebarMenuButton>
  );
};
