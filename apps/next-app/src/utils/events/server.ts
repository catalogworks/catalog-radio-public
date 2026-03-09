"use server";
import "server-only";

// Utils
import { initializeServerTracking } from "@catalogworks/tracking-utils/server";

// Constants
import { IS_PROD_ENV } from "@/constants/env";

const tracking = initializeServerTracking({
  isDev: !IS_PROD_ENV,
  repository: "catalog-radio",
  application: "catalog-radio-next-app",
});

export const trackServerEvent = tracking.trackServerEvent;
