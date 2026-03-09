import "server-only";

// Utils
import { userAgent } from "next/server";

export const getIsMobileDevice = (reqHeaders: Headers) => {
  const { device } = userAgent({ headers: reqHeaders });
  // Guard against cases where `device` may be undefined due to a malformed or missing user-agent string.
  return device?.type === "mobile";
};
