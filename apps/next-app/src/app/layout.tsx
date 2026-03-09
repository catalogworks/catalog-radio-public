// Providers
import ReactQueryProvider from "@/app/ReactQueryProvider";
import WalletProvider from "@/app/WalletProvider";
import { Store } from "@/store";

// Components
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Toaster } from "@/components/ui/Sonner";
import { ErrorIcon, SuccessIcon } from "@/components/ToasterIcons";
import { MusicPlayer } from "@/components/MusicPlayer/MusicPlayer";
import { LoadingDots } from "@/components/Animated/LoadingDots";
import { Tracking } from "@/components/Analytics/Tracking";
import { Header } from "@/components/Header/Header";
import { WindDownBanner } from "@/components/WindDownBanner";

// Styles
import { PPNeueBit, PPNeueMontreal, IBMPlex, Interact } from "@/styles/fonts";
import "@/styles/globals.css";

// Constants
import {
  SITE_NAME,
  SITE_DESCRIPTION,
  SITE_ICONS,
  MANIFEST_FILE_PATH,
  BASE_OG,
} from "@/constants/metadata";
import { CATALOG_PROD_URL } from "@/constants/links";

// Utils
import { getServerSession } from "@/utils/api/session";

// Types
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  icons: SITE_ICONS,
  openGraph: {
    ...BASE_OG,
    url: CATALOG_PROD_URL,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

const RootLayout = async ({ children }: { children: React.ReactNode }) => {
  // Clone the session while guarding against environments that lack `structuredClone`.
  const rawSession = await getServerSession();
  const session =
    typeof structuredClone === "function"
      ? structuredClone(rawSession)
      : rawSession === undefined
        ? undefined
        : (JSON.parse(JSON.stringify(rawSession)) as typeof rawSession);
  return (
    <html
      lang="en"
      className={`${PPNeueBit.variable} ${PPNeueMontreal.variable} ${IBMPlex.variable} ${Interact.variable}`}
    >
      <head>
        <link
          rel="manifest"
          href={MANIFEST_FILE_PATH}
          crossOrigin="use-credentials"
        />
        <meta
          // prevents iOS safari from zooming in on input focus where font size is < 16px
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1"
        />
      </head>
      <body className="overscroll-y-none">
        <ReactQueryProvider>
          <WalletProvider session={session}>
            <Store session={session}>
              <Header />
              <WindDownBanner />
              {children}
              <MusicPlayer />
              <SpeedInsights />
              <Toaster
                icons={{
                  loading: <LoadingDots />,
                  success: <SuccessIcon />,
                  error: <ErrorIcon />,
                }}
              />
            </Store>
            <Tracking />
          </WalletProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
};

export default RootLayout;
