"use client";

// Providers
import { type PrivyClientConfig, PrivyProvider } from "@privy-io/react-auth";
import { WagmiProvider, createConfig } from "@privy-io/wagmi";

// Hooks
import { useEffect } from "react";

// Utils
import { getChainForEnv } from "@/utils/chains";

// Constants
import { BASE_MAINNET_RPC_URL, BASE_SEPOLIA_RPC_URL } from "@/constants/chains";
import { type Chain, base, baseSepolia } from "viem/chains";
import { ABOUT_LINKS } from "@/constants/links";
import { IS_PROD_ENV } from "@/constants/env";
import { http } from "viem";

// Types
import type { ISession } from "@/utils/api/session";

const chains: [Chain, ...Chain[]] = IS_PROD_ENV ? [base] : [baseSepolia];

const privyConfig: PrivyClientConfig = {
  appearance: {
    showWalletLoginFirst: false,
    accentColor: "#fafafa",
    theme: "#262626",
    // logo: "", // bring this back if you like dev errors (hiding logo via globals.css overrides rn)
  },
  loginMethodsAndOrder: {
    primary: ["email"],
    overflow: ["coinbase_wallet", "metamask", "rainbow", "detected_wallets"],
  },
  walletConnectCloudProjectId: process.env.WALLETCONNECT_PROJECT_ID,
  defaultChain: getChainForEnv(),
  embeddedWallets: {
    ethereum: {
      createOnLogin: "users-without-wallets",
    },
    showWalletUIs: false,
  },
  mfa: {
    noPromptOnMfaRequired: false,
  },
  legal: {
    termsAndConditionsUrl: ABOUT_LINKS.TERMS.link,
    privacyPolicyUrl: ABOUT_LINKS.PRIVACY.link,
  },
};

const wagmiConfig = createConfig({
  ssr: true,
  multiInjectedProviderDiscovery: false,
  chains,
  transports: {
    [base.id]: http(`${BASE_MAINNET_RPC_URL}/${process.env.ALCHEMY_ID}`),
    [baseSepolia.id]: http(`${BASE_SEPOLIA_RPC_URL}/${process.env.ALCHEMY_ID}`),
  },
});

type WalletProviderProps = {
  session?: ISession | null;
  children: React.ReactNode;
};

const WalletProvider = ({ session, children }: WalletProviderProps) => {
  useEffect(() => {
    if (session?.jwt) {
      localStorage.setItem("hasuraJwt", session.jwt);
    }
  }, [session]);

  return (
    <PrivyProvider
      appId={process.env.PRIVY_APP_ID as string}
      clientId={process.env.PRIVY_CLIENT_ID as string}
      config={privyConfig}
    >
      <WagmiProvider config={wagmiConfig}>{children}</WagmiProvider>
    </PrivyProvider>
  );
};

export default WalletProvider;
