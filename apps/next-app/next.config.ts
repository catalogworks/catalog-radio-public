import type { NextConfig } from "next";
import { withSentryConfig, type SentryBuildOptions } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  transpilePackages: ["@catalogworks/tracking-utils"],
  // security headers for PCI compliance
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'",
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "catalog.mypinata.cloud",
        port: "",
      },
      {
        protocol: "https",
        hostname: "catalogradio.mypinata.cloud",
        port: "",
      },
      {
        protocol: "https",
        hostname: "arweave.b-cdn.net",
        port: "",
      },
      {
        protocol: "https",
        hostname: "gateway.irys.xyz",
        port: "",
      },
      {
        protocol: "https",
        hostname: "gateway.irysnetwork.com",
        port: "",
      },
      {
        protocol: "https",
        hostname: "arweave-m.b-cdn.net",
        port: "",
      },
      {
        protocol: "https",
        hostname: "catalog.myfilebase.com",
        port: "",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        port: "",
      },
    ],
  },
  serverExternalPackages: ["@vercel/og"],
  env: {
    VERCEL_ENV: process.env.VERCEL_ENV, // do not remove
    VERCEL_URL: process.env.VERCEL_URL, // do not remove
    CATALOG_PROD_HASURA_API_URL: process.env.CATALOG_PROD_HASURA_API_URL,
    ALCHEMY_ID: process.env.ALCHEMY_ID,
    ALCHEMY_MAINNET_ENDPOINT: process.env.ALCHEMY_MAINNET_ENDPOINT,
    WALLETCONNECT_PROJECT_ID: process.env.WALLETCONNECT_PROJECT_ID,
    PRIVY_CLIENT_ID: process.env.PRIVY_CLIENT_ID,
    PRIVY_APP_ID: process.env.PRIVY_APP_ID,
    REST_API_URL: process.env.REST_API_URL,
    NEXT_PUBLIC_NOTIFICATIONS_ENDPOINT:
      process.env.NEXT_PUBLIC_NOTIFICATIONS_ENDPOINT,
    NEXT_PUBLIC_SANITY_DATASET: process.env.NEXT_PUBLIC_SANITY_DATASET,
    NEXT_PUBLIC_SANITY_PROJECT_ID: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    NEXT_PUBLIC_SANITY_API_VERSION: process.env.NEXT_PUBLIC_SANITY_API_VERSION,
    NEXT_PUBLIC_MEILISEARCH_HOST: process.env.NEXT_PUBLIC_MEILISEARCH_HOST,
    NEXT_PUBLIC_MEILISEARCH_API_KEY:
      process.env.NEXT_PUBLIC_MEILISEARCH_API_KEY,
    ENABLE_EMAIL_SUBSCRIPTIONS: process.env.ENABLE_EMAIL_SUBSCRIPTIONS,
    THIRDWEB_BACKEND_WALLET: process.env.THIRDWEB_BACKEND_WALLET,
    CRC_CONTRACT_URI: process.env.CRC_CONTRACT_URI,
  },
  // ! see https://github.com/WalletConnect/walletconnect-monorepo/issues/1908
  webpack: (config) => {
    config.externals.push("pino-pretty", "lokijs", "encoding");
    return config;
  },

  // static path rewrite for apple pay domain association file
  async rewrites() {
    const env = process.env.VERCEL_ENV;
    return [
      {
        source: "/.well-known/apple-developer-merchantid-domain-association",
        destination:
          env === "production"
            ? "/merchantid/production/apple-developer-merchantid-domain-association"
            : "/merchantid/sandbox/apple-developer-merchantid-domain-association",
      },
    ];
  },
};

const sentryOptions: SentryBuildOptions = {
  widenClientFileUpload: true,
  sourcemaps: {
    disable: false,
    assets: ["./public/**/*", "./.next/static/**/*"],
    ignore: ["./node_modules/**/*", "./test/**/*"],
    deleteSourcemapsAfterUpload: true,
  },
  disableLogger: true,
  automaticVercelMonitors: true,
  silent: true,
  org: "catalogworks",
  project: "catalog-radio",
};

module.exports = withSentryConfig(nextConfig, sentryOptions);
