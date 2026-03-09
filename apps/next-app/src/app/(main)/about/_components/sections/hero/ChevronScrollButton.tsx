"use client";

import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";

export const ChevronScrollButton = () => {
  const scrollToNextSection = () => {
    // Get the viewport height and add a bit more to scroll slightly past one full section
    const viewportHeight = window.innerHeight;
    window.scrollTo({ top: viewportHeight * 1.1, behavior: "smooth" });
  };

  return (
    <Button
      variant="none"
      onClick={scrollToNextSection}
      className="chevron-float group absolute bottom-6 left-1/2 z-30 mx-auto hidden h-10 w-24 -translate-x-1/2 transform cursor-pointer items-center justify-center rounded-xl transition-all duration-300 hover:bg-card active:scale-95 sm:flex"
    >
      <ChevronDown className="h-6 w-6 text-popover transition-transform duration-300 group-hover:translate-y-0.5" />
    </Button>
  );
};
