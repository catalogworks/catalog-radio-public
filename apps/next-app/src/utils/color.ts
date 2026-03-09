// Utils
import { converter, formatHex, clampRgb, displayable } from "culori";
import tailwindConfig from "../../tailwind.config";

// Types
import type { BLUR_AMOUNT, HexColor, Palette } from "@/types/color";

// create converter for hex -> oklch transformations
const toOklch = converter("oklch");

// converts hex color to OKLCH using culori
const hexToOklch = (hex: HexColor): { l: number; c: number; h: number } => {
  const oklchColor = toOklch(hex);
  if (!oklchColor) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  return { l: oklchColor.l ?? 0, c: oklchColor.c ?? 0, h: oklchColor.h ?? 0 };
};

// converts OKLCH colors to hex using culori with proper gamut clamping
const oklchToHex = (l: number, c: number, h: number): HexColor => {
  const oklchColor = { mode: "oklch" as const, l, c, h };

  // check if color is displayable, if not, clamp to RGB gamut
  if (!displayable(oklchColor)) {
    const clampedColor = clampRgb(oklchColor);
    return formatHex(clampedColor) as HexColor;
  }

  return formatHex(oklchColor) as HexColor;
};

// programatically get reference colors directly from tailwind config
const getReferenceColors = () => {
  // @ts-ignore
  // biome-ignore lint/suspicious/noExplicitAny: cast bypasses TS complexity
  const colors = tailwindConfig.theme?.extend?.colors as any;

  if (!colors) {
    throw new Error("Could not find theme colors in tailwind config");
  }

  // helper to safely extract color values with runtime type checking
  const getColor = (colorDef: unknown, key?: string): HexColor => {
    if (typeof colorDef === "string") return colorDef as HexColor;
    if (typeof colorDef === "object" && colorDef !== null && key) {
      const obj = colorDef as Record<string, unknown>;
      const value = obj[key];
      if (typeof value === "string") return value as HexColor;
    }
    if (typeof colorDef === "object" && colorDef !== null) {
      const obj = colorDef as Record<string, unknown>;
      if (typeof obj.DEFAULT === "string") return obj.DEFAULT as HexColor;
    }
    throw new Error(
      `Could not extract color for ${key || "unknown"}: ${JSON.stringify(colorDef)}`,
    );
  };

  return {
    primary: getColor(colors.primary),
    primaryForeground: getColor(colors.primary, "foreground"),
    primaryHover: getColor(colors.primary, "hover"),
    primaryActive: getColor(colors.primary, "active"),
    secondary: getColor(colors.secondary),
    secondaryForeground: getColor(colors.secondary, "foreground"),
    secondaryHover: getColor(colors.secondary, "hover"),
    secondaryActive: getColor(colors.secondary, "active"),
    background: getColor(colors.background),
    foreground: getColor(colors.foreground),
    foregroundDim: getColor(colors.foreground, "dim"),
    destructive: getColor(colors.destructive),
    destructiveForeground: getColor(colors.destructive, "foreground"),
    muted: getColor(colors.muted),
    mutedForeground: getColor(colors.muted, "foreground"),
    accent: getColor(colors.accent),
    accentForeground: getColor(colors.accent, "foreground"),
    input: getColor(colors.input),
    inputBrighter: getColor(colors.input, "brighter"),
    border: getColor(colors.border),
    popover: getColor(colors.popover),
    popoverForeground: getColor(colors.popover, "foreground"),
    card: getColor(colors.card),
    cardForeground: getColor(colors.card, "foreground"),
    ring: getColor(colors.ring),
    brand: getColor(colors.brand),
    sidebarBackground: getColor(colors.sidebar, "background"),
    sidebarForeground: getColor(colors.sidebar, "foreground"),
    sidebarPrimary: getColor(colors.sidebar, "primary"),
    sidebarPrimaryForeground: getColor(colors.sidebar, "primaryForeground"),
    sidebarAccent: getColor(colors.sidebar, "accent"),
    sidebarAccentForeground: getColor(colors.sidebar, "accentForeground"),
    sidebarBorder: getColor(colors.sidebar, "border"),
    sidebarRing: getColor(colors.sidebar, "ring"),
  };
};

// helper to generate palette color by adjusting only lightness based on reference delta
const generateColor = (
  refHex: HexColor,
  refBackgroundOklch: { l: number; c: number; h: number },
  backgroundOklch: { l: number; c: number; h: number },
) => {
  const refOklch = hexToOklch(refHex);
  const lightnessDelta = refOklch.l - refBackgroundOklch.l;
  const newLightness = Math.max(
    0,
    Math.min(1, backgroundOklch.l + lightnessDelta),
  );

  // use background chroma and hue unchanged
  const newChroma = backgroundOklch.c;
  const newHue = backgroundOklch.h;

  return oklchToHex(newLightness, newChroma, newHue);
};

/**
 * generates a complete theme palette from a background hex color with identical nomenclature
 * to the tailwind config, maintaining proper contrast relationships
 */
export const generateThemePalette = (backgroundHex: HexColor | undefined) => {
  if (!backgroundHex) return getDefaultPaletteFromTailwind();

  const backgroundOklch = hexToOklch(backgroundHex);
  const refColors = getReferenceColors();
  const refBackgroundOklch = hexToOklch(refColors.background);

  return {
    primary: {
      DEFAULT: generateColor(
        refColors.primary,
        refBackgroundOklch,
        backgroundOklch,
      ),
      foreground: generateColor(
        refColors.primaryForeground,
        refBackgroundOklch,
        backgroundOklch,
      ),
      hover: generateColor(
        refColors.primaryHover,
        refBackgroundOklch,
        backgroundOklch,
      ),
      active: generateColor(
        refColors.primaryActive,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    secondary: {
      DEFAULT: generateColor(
        refColors.secondary,
        refBackgroundOklch,
        backgroundOklch,
      ),
      foreground: generateColor(
        refColors.secondaryForeground,
        refBackgroundOklch,
        backgroundOklch,
      ),
      hover: generateColor(
        refColors.secondaryHover,
        refBackgroundOklch,
        backgroundOklch,
      ),
      active: generateColor(
        refColors.secondaryActive,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    background: {
      DEFAULT: backgroundHex,
    },
    foreground: {
      DEFAULT: generateColor(
        refColors.foreground,
        refBackgroundOklch,
        backgroundOklch,
      ),
      dim: generateColor(
        refColors.foregroundDim,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    destructive: {
      DEFAULT: generateColor(
        refColors.destructive,
        refBackgroundOklch,
        backgroundOklch,
      ),
      foreground: generateColor(
        refColors.destructiveForeground,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    muted: {
      DEFAULT: generateColor(
        refColors.muted,
        refBackgroundOklch,
        backgroundOklch,
      ),
      foreground: generateColor(
        refColors.mutedForeground,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    accent: {
      DEFAULT: generateColor(
        refColors.accent,
        refBackgroundOklch,
        backgroundOklch,
      ),
      foreground: generateColor(
        refColors.accentForeground,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    input: {
      DEFAULT: generateColor(
        refColors.input,
        refBackgroundOklch,
        backgroundOklch,
      ),
      brighter: generateColor(
        refColors.inputBrighter,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    border: {
      DEFAULT: generateColor(
        refColors.border,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    popover: {
      DEFAULT: generateColor(
        refColors.popover,
        refBackgroundOklch,
        backgroundOklch,
      ),
      foreground: generateColor(
        refColors.popoverForeground,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    card: {
      DEFAULT: generateColor(
        refColors.card,
        refBackgroundOklch,
        backgroundOklch,
      ),
      foreground: generateColor(
        refColors.cardForeground,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    ring: {
      DEFAULT: generateColor(
        refColors.ring,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    brand: {
      DEFAULT: generateColor(
        refColors.brand,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
    sidebar: {
      background: generateColor(
        refColors.sidebarBackground,
        refBackgroundOklch,
        backgroundOklch,
      ),
      foreground: generateColor(
        refColors.sidebarForeground,
        refBackgroundOklch,
        backgroundOklch,
      ),
      primary: generateColor(
        refColors.sidebarPrimary,
        refBackgroundOklch,
        backgroundOklch,
      ),
      primaryForeground: generateColor(
        refColors.sidebarPrimaryForeground,
        refBackgroundOklch,
        backgroundOklch,
      ),
      accent: generateColor(
        refColors.sidebarAccent,
        refBackgroundOklch,
        backgroundOklch,
      ),
      accentForeground: generateColor(
        refColors.sidebarAccentForeground,
        refBackgroundOklch,
        backgroundOklch,
      ),
      border: generateColor(
        refColors.sidebarBorder,
        refBackgroundOklch,
        backgroundOklch,
      ),
      ring: generateColor(
        refColors.sidebarRing,
        refBackgroundOklch,
        backgroundOklch,
      ),
    },
  };
};

// creates a default palette using the colors directly from the Tailwind config
// this ensures the default palette always matches the theme defined in tailwind.config.ts
export const getDefaultPaletteFromTailwind = () => {
  const refColors = getReferenceColors();

  return {
    primary: {
      DEFAULT: refColors.primary,
      foreground: refColors.primaryForeground,
      hover: refColors.primaryHover,
      active: refColors.primaryActive,
    },
    secondary: {
      DEFAULT: refColors.secondary,
      foreground: refColors.secondaryForeground,
      hover: refColors.secondaryHover,
      active: refColors.secondaryActive,
    },
    background: {
      DEFAULT: refColors.background,
    },
    foreground: {
      DEFAULT: refColors.foreground,
      dim: refColors.foregroundDim,
    },
    destructive: {
      DEFAULT: refColors.destructive,
      foreground: refColors.destructiveForeground,
    },
    muted: {
      DEFAULT: refColors.muted,
      foreground: refColors.mutedForeground,
    },
    accent: {
      DEFAULT: refColors.accent,
      foreground: refColors.accentForeground,
    },
    input: {
      DEFAULT: refColors.input,
      brighter: refColors.inputBrighter,
    },
    border: {
      DEFAULT: refColors.border,
    },
    popover: {
      DEFAULT: refColors.popover,
      foreground: refColors.popoverForeground,
    },
    card: {
      DEFAULT: refColors.card,
      foreground: refColors.cardForeground,
    },
    ring: {
      DEFAULT: refColors.ring,
    },
    brand: {
      DEFAULT: refColors.brand,
    },
    sidebar: {
      background: refColors.sidebarBackground,
      foreground: refColors.sidebarForeground,
      primary: refColors.sidebarPrimary,
      primaryForeground: refColors.sidebarPrimaryForeground,
      accent: refColors.sidebarAccent,
      accentForeground: refColors.sidebarAccentForeground,
      border: refColors.sidebarBorder,
      ring: refColors.sidebarRing,
    },
  };
};

// set all palette colors as CSS custom properties with --palette-* naming
// only set variables when colors exist in the palette
export const setPaletteCssVars = (palette: Palette) => {
  if (typeof window !== "undefined") {
    const root = document.documentElement;

    // primary
    if (palette.primary?.DEFAULT)
      root.style.setProperty("--palette-primary", palette.primary.DEFAULT);
    if (palette.primary?.foreground)
      root.style.setProperty(
        "--palette-primary-foreground",
        palette.primary.foreground,
      );
    if (palette.primary?.hover)
      root.style.setProperty("--palette-primary-hover", palette.primary.hover);
    if (palette.primary?.active)
      root.style.setProperty(
        "--palette-primary-active",
        palette.primary.active,
      );

    // secondary
    if (palette.secondary?.DEFAULT)
      root.style.setProperty("--palette-secondary", palette.secondary.DEFAULT);
    if (palette.secondary?.foreground)
      root.style.setProperty(
        "--palette-secondary-foreground",
        palette.secondary.foreground,
      );
    if (palette.secondary?.hover)
      root.style.setProperty(
        "--palette-secondary-hover",
        palette.secondary.hover,
      );
    if (palette.secondary?.active)
      root.style.setProperty(
        "--palette-secondary-active",
        palette.secondary.active,
      );

    // background & foreground
    if (palette.background?.DEFAULT)
      root.style.setProperty(
        "--palette-background",
        palette.background.DEFAULT,
      );
    if (palette.foreground?.DEFAULT)
      root.style.setProperty(
        "--palette-foreground",
        palette.foreground.DEFAULT,
      );
    if (palette.foreground?.dim)
      root.style.setProperty(
        "--palette-foreground-dim",
        palette.foreground.dim,
      );

    // destructive
    if (palette.destructive?.DEFAULT)
      root.style.setProperty(
        "--palette-destructive",
        palette.destructive.DEFAULT,
      );
    if (palette.destructive?.foreground)
      root.style.setProperty(
        "--palette-destructive-foreground",
        palette.destructive.foreground,
      );

    // muted
    if (palette.muted?.DEFAULT)
      root.style.setProperty("--palette-muted", palette.muted.DEFAULT);
    if (palette.muted?.foreground)
      root.style.setProperty(
        "--palette-muted-foreground",
        palette.muted.foreground,
      );

    // accent
    if (palette.accent?.DEFAULT)
      root.style.setProperty("--palette-accent", palette.accent.DEFAULT);
    if (palette.accent?.foreground)
      root.style.setProperty(
        "--palette-accent-foreground",
        palette.accent.foreground,
      );

    // input
    if (palette.input?.DEFAULT)
      root.style.setProperty("--palette-input", palette.input.DEFAULT);
    if (palette.input?.brighter)
      root.style.setProperty(
        "--palette-input-brighter",
        palette.input.brighter,
      );

    // border and other utilities
    if (palette.border?.DEFAULT)
      root.style.setProperty("--palette-border", palette.border.DEFAULT);
    if (palette.ring?.DEFAULT)
      root.style.setProperty("--palette-ring", palette.ring.DEFAULT);
    if (palette.brand?.DEFAULT)
      root.style.setProperty("--palette-brand", palette.brand.DEFAULT);

    // popover
    if (palette.popover?.DEFAULT)
      root.style.setProperty("--palette-popover", palette.popover.DEFAULT);
    if (palette.popover?.foreground)
      root.style.setProperty(
        "--palette-popover-foreground",
        palette.popover.foreground,
      );

    // card
    if (palette.card?.DEFAULT)
      root.style.setProperty("--palette-card", palette.card.DEFAULT);
    if (palette.card?.foreground)
      root.style.setProperty(
        "--palette-card-foreground",
        palette.card.foreground,
      );

    // sidebar
    if (palette.sidebar?.background)
      root.style.setProperty(
        "--palette-sidebar-background",
        palette.sidebar.background,
      );
    if (palette.sidebar?.foreground)
      root.style.setProperty(
        "--palette-sidebar-foreground",
        palette.sidebar.foreground,
      );
    if (palette.sidebar?.primary)
      root.style.setProperty(
        "--palette-sidebar-primary",
        palette.sidebar.primary,
      );
    if (palette.sidebar?.primaryForeground)
      root.style.setProperty(
        "--palette-sidebar-primary-foreground",
        palette.sidebar.primaryForeground,
      );
    if (palette.sidebar?.accent)
      root.style.setProperty(
        "--palette-sidebar-accent",
        palette.sidebar.accent,
      );
    if (palette.sidebar?.accentForeground)
      root.style.setProperty(
        "--palette-sidebar-accent-foreground",
        palette.sidebar.accentForeground,
      );
    if (palette.sidebar?.border)
      root.style.setProperty(
        "--palette-sidebar-border",
        palette.sidebar.border,
      );
    if (palette.sidebar?.ring)
      root.style.setProperty("--palette-sidebar-ring", palette.sidebar.ring);
  }
};

export const setBlurCssVar = (blurAmount: BLUR_AMOUNT) => {
  // safeguard against calling this in server components
  if (typeof window !== "undefined") {
    const root = document.documentElement;
    root.style.setProperty("--hero-artwork-blur", blurAmount);
  }
};
