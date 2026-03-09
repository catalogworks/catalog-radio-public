// Types
import type { generateThemePalette } from "@/utils/color";

export type HexColor = `#${string}`;
export type Palette = ReturnType<typeof generateThemePalette>;
export enum BLUR_AMOUNT {
  NONE = "0px",
  MEDIUM = "20px",
  FULL = "40px",
}

export type ReleaseTheme = {
  backgroundColor: HexColor;
  blurAmount: BLUR_AMOUNT;
};
