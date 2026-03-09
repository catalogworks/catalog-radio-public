"use client";

// Hooks
import { useEffect, useRef, useState } from "react";

// Utils
import { cn } from "@/utils/tailwind";

const HEADER_HEIGHT = 60;

export const StickySidebar = ({
  children,
  loading,
  className = "",
}: { className?: string; loading: boolean; children: React.ReactNode }) => {
  const sidebarRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isSticky, setIsSticky] = useState<boolean>(false);
  const [stickyPosition, setStickyPosition] = useState<"top" | "bottom">(
    "bottom",
  );
  const isStickyRef = useRef(isSticky);
  const [initialSidebarTop, setInitialSidebarTop] = useState<number | null>(
    null,
  );

  const [sidebarWidth, setSidebarWidth] = useState<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Create the observer only once
    const ro = new ResizeObserver((entries) => {
      // entries[0].contentRect.width is the *inner* width (padding box)
      const { width } = entries[0].contentRect;
      setSidebarWidth(width);
    });

    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    isStickyRef.current = isSticky;
  }, [isSticky]);

  useEffect(() => {
    if (loading) return;
    const sidebar = sidebarRef.current;
    const container = containerRef.current;
    if (!sidebar || !container) return;

    // Record the initial top position of the sidebar
    if (initialSidebarTop === null) {
      const rect = sidebar.getBoundingClientRect();
      setInitialSidebarTop(rect.top + window.scrollY);
    }

    const handleScroll = (): void => {
      if (!sidebar || !container || initialSidebarTop === null) return;

      const windowHeight = window.innerHeight;
      const scrollY = window.scrollY;
      const sidebarRect = sidebar.getBoundingClientRect();
      const sidebarHeight = sidebarRect.height;

      // Determine if the viewport is tall enough to show the entire sidebar
      const isViewportTall = windowHeight > sidebarHeight + 100; // Adding buffer

      // Calculate where the bottom of the sidebar would be naturally positioned
      const naturalSidebarBottom = initialSidebarTop + sidebarHeight;

      // Calculate where the bottom of the viewport is
      const viewportBottom = scrollY + windowHeight;

      // For tall viewports, we'll stick to top when scrolling down
      if (isViewportTall) {
        // Check if we've scrolled past the initial top position minus header height
        // This ensures we start sticking when the top of the sidebar would reach the bottom of the header
        if (scrollY > initialSidebarTop - HEADER_HEIGHT && scrollY > 0) {
          if (!isStickyRef.current || stickyPosition !== "top") {
            setIsSticky(true);
            setStickyPosition("top");
          }
        } else {
          if (isStickyRef.current) {
            setIsSticky(false);
          }
        }
      }
      // For normal/short viewports, stick to bottom when sidebar would go off screen
      else {
        if (viewportBottom >= naturalSidebarBottom && scrollY > 0) {
          if (!isStickyRef.current || stickyPosition !== "bottom") {
            setIsSticky(true);
            setStickyPosition("bottom");
          }
        } else {
          if (isStickyRef.current) {
            setIsSticky(false);
          }
        }
      }
    };

    // Initial check
    handleScroll();

    // Add scroll event listener
    window.addEventListener("scroll", handleScroll);

    // Handle window resize
    const handleResize = () => {
      // Reset the initial top on resize if sidebar is not sticky
      if (!isStickyRef.current && sidebar) {
        const rect = sidebar.getBoundingClientRect();
        setInitialSidebarTop(rect.top + window.scrollY);
      }
      handleScroll();
    };

    window.addEventListener("resize", handleResize);

    // Clean up
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [loading, initialSidebarTop, stickyPosition]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "min-h-screen min-w-25 max-md:hidden lg:flex-shrink-0 w-full",
        className,
      )}
    >
      <div
        ref={sidebarRef}
        className={cn(
          "bottom-30 flex min-w-25 flex-col gap-8 pb-48",
          className,
        )}
        style={{
          position: isSticky ? "fixed" : "relative",
          top:
            stickyPosition === "top" && isSticky
              ? `${HEADER_HEIGHT}px`
              : "auto",
          bottom: stickyPosition === "bottom" && isSticky ? "0" : "auto",
          width: sidebarWidth ?? "auto",
        }}
      >
        {children}
      </div>
    </div>
  );
};
