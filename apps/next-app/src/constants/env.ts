// env
export const IS_PROD_ENV = process.env.VERCEL_ENV === "production";
export const IS_PREVIEW_ENV = process.env.VERCEL_ENV === "preview";
export const IS_LOCAL_ENV = process.env.VERCEL_ENV === undefined;

// feature flags
export const IS_TAPE_FX_SCRUB_ENABLED =
  process.env.TAPE_FX_SCRUB_IS_ENABLED === "true";
