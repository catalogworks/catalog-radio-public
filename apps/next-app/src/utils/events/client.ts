import { initializeClientTracking } from "@catalogworks/tracking-utils/client";
import { IS_PROD_ENV } from "@/constants/env";

const tracking = initializeClientTracking({
  isDev: !IS_PROD_ENV,
  repository: "catalog-radio",
  application: "catalog-radio-next-app",
});

export const trackClientEvent = tracking.trackClientEvent;
export const identify = tracking.identify;
export const trackPageView = tracking.trackPageView;
