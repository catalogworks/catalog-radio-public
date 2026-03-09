"use client";

// Components
import { ChevronLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";

// Hooks
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export const BackButton = () => {
  const router = useRouter();
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const hasHistory = sessionStorage.getItem("hasNavigated");
    if (hasHistory) setHidden(false);
  }, []);

  if (hidden) return null;

  return (
    <Button
      variant="none"
      onClick={() => router.back()}
      className="fixed left-4 top-[75px] z-50 hidden p-0 md:block"
    >
      <ChevronLeftIcon className="h-6 w-6 cursor-pointer select-none text-foreground transition-all ease-in-out hover:scale-105 active:scale-95" />
    </Button>
  );
};
