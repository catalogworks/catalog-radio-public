"use client";

// Hooks
import { createContext, useState, useEffect, useRef, useContext } from "react";
import { usePageName } from "@/hooks/usePageName";

// Utils
import {
  setPaletteCssVars,
  getDefaultPaletteFromTailwind,
} from "@/utils/color";

// Constants
import { RELEASE_PAGE, TRACK_PAGE } from "@/constants/mixpanel";

// Types
import type { Palette } from "@/types/color";

interface PaletteContextType {
  palette: Palette;
  setPalette: (palette: Palette) => void;
}

export const PaletteContext = createContext<PaletteContextType | undefined>(
  undefined,
);

export const PaletteProvider = ({
  children,
}: { children: React.ReactNode }) => {
  const [palette, setPalette] = useState<Palette>(
    getDefaultPaletteFromTailwind(),
  );

  const page = usePageName();
  const isRecordPage = [RELEASE_PAGE, TRACK_PAGE].includes(page ?? "");
  const prevIsRecordPageRef = useRef(isRecordPage);

  // handle palette CSS vars and reset when to/from custom record pages
  useEffect(() => {
    const prevIsRecordPage = prevIsRecordPageRef.current;
    const defaultPalette = getDefaultPaletteFromTailwind();

    if (isRecordPage) {
      // set CSS vars with current palette on record pages
      setPaletteCssVars(palette);
    } else if (prevIsRecordPage && !isRecordPage) {
      // reset CSS vars & palette state to default when navigating away from record pages
      if (JSON.stringify(palette) !== JSON.stringify(defaultPalette)) {
        setPaletteCssVars(defaultPalette);
        setPalette(defaultPalette);
      }
    }

    prevIsRecordPageRef.current = isRecordPage;
  }, [palette, isRecordPage]);

  return (
    <PaletteContext.Provider value={{ palette, setPalette }}>
      {children}
    </PaletteContext.Provider>
  );
};

export const usePalette = () => {
  const context = useContext(PaletteContext);
  if (!context)
    throw new Error("usePalette() must be used within <PaletteProvider>");
  return context;
};
