"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X } from "@/components/icons/misc/X";
import { cn } from "@/utils/tailwind";
import { usePageName } from "@/hooks/usePageName";
import {
  RELEASE_PAGE,
  TRACK_PAGE,
  LEGACY_TRACK_PAGE,
} from "@/constants/mixpanel";

const STORAGE_KEY = "wind_down_banner_dismissed";

const HIDDEN_PAGES = [RELEASE_PAGE, TRACK_PAGE, LEGACY_TRACK_PAGE];

export const WindDownBanner = () => {
  const page = usePageName();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) !== "true") {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible || HIDDEN_PAGES.includes(page ?? "")) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {}
    setVisible(false);
  };

  return (
    <div
      className={cn(
        "fixed z-40 h-[82px] overflow-clip rounded-2xl border border-solid border-[var(--palette-border)] bg-[#181818]",
        "flex items-center gap-5 px-[22px]",
        "top-[71px] inset-x-2",
        "sm:right-[18px] sm:left-auto sm:w-[422px]",
      )}
    >
      <Image
        src="/assets/icons/logos/catalog/logo-light.svg"
        alt="Catalog logo"
        width={32}
        height={32}
        className="shrink-0"
      />

      <div className="flex min-w-0 flex-col font-[family-name:var(--font-pp-neue-montreal)] text-base">
        <p className="text-white">Catalog is winding down</p>
        <a
          href="https://fin.catalog.works"
          className="text-[#f6f8a9] hover:opacity-80 transition-opacity"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="underline">Read the announcement</span>
          &nbsp;&rarr;
        </a>
      </div>

      <button
        onClick={dismiss}
        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full transition-transform duration-6000 ease-in will-change-transform hover:duration-30000 hover:[transform:rotate(3600deg)_translateY(-50%)] hover:[transition:transform_30000ms_ease-in] focus:outline-none"
        aria-label="Dismiss banner"
      >
        <div className="opacity-70 duration-200 hover:opacity-100">
          <X title="Close" size={24} color="var(--palette-foreground)" />
          <span className="sr-only">Close</span>
        </div>
      </button>
    </div>
  );
};
