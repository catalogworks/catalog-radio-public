// This file configures the initialization of Sentry on the client.
// The config you add here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

// Utils
import {
  init,
  browserTracingIntegration,
  replayIntegration,
} from "@sentry/nextjs";

// Constants
import { IS_PROD_ENV } from "@/constants/env";

const SENTRY_DSN = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;

init({
  dsn: SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV,
  integrations: [
    browserTracingIntegration(),
    replayIntegration({
      maskAllText: false,
      blockAllMedia: false,
      maskAllInputs: false,
    }),
  ],
  tracesSampleRate: IS_PROD_ENV ? 0.2 : 1,
  attachStacktrace: true,
  replaysOnErrorSampleRate: 1.0,
  replaysSessionSampleRate: IS_PROD_ENV ? 0.1 : 0,
});
