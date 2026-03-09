export type AvatarSize =
  // these values match the figma variants
  | "xxs"
  | "xs"
  | "ssm"
  | "sm"
  | "smmd"
  | "md"
  | "lg"
  | "xl"
  | "xxl"
  | "xxxl"
  | "xxxxl";

export const AVATAR_SIZE_MAP = {
  xxs: 20,
  xs: 24,
  ssm: 28, // only used in desktop user menu
  sm: 32,
  smmd: 40,
  md: 44,
  lg: 72,
  xl: 112,
  xxl: 128,
  xxxl: 140,
  xxxxl: 250,
}; // px

export const avatarPxSizes: Record<AvatarSize, string> = {
  xxs: `h-${AVATAR_SIZE_MAP.xxs / 4} w-${AVATAR_SIZE_MAP.xxs / 4}`,
  xs: `h-${AVATAR_SIZE_MAP.xs / 4} w-${AVATAR_SIZE_MAP.xs / 4}`,
  ssm: `h-${AVATAR_SIZE_MAP.ssm / 4} w-${AVATAR_SIZE_MAP.ssm / 4}`,
  sm: `h-${AVATAR_SIZE_MAP.sm / 4} w-${AVATAR_SIZE_MAP.sm / 4}`,
  smmd: `h-${AVATAR_SIZE_MAP.smmd / 4} w-${AVATAR_SIZE_MAP.smmd / 4}`,
  md: `h-${AVATAR_SIZE_MAP.md / 4} w-${AVATAR_SIZE_MAP.md / 4}`,
  lg: `h-${AVATAR_SIZE_MAP.lg / 4} w-${AVATAR_SIZE_MAP.lg / 4}`,
  xl: `h-${AVATAR_SIZE_MAP.xl / 4} w-${AVATAR_SIZE_MAP.xl / 4}`,
  xxl: `h-${AVATAR_SIZE_MAP.xxl / 4} w-${AVATAR_SIZE_MAP.xxl / 4}`,
  xxxl: `h-${AVATAR_SIZE_MAP.xxxl / 4} w-${AVATAR_SIZE_MAP.xxxl / 4}`,
  xxxxl: `h-[${AVATAR_SIZE_MAP.xxxxl}px] w-[${AVATAR_SIZE_MAP.xxxxl}px]`,
};
