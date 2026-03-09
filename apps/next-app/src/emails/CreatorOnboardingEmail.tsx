// Components
import {
  Body,
  Container,
  Head,
  Html,
  Preview,
  Section,
  Link,
  Tailwind,
  Font,
  Text,
} from "@react-email/components";

// Constants
import { CATALOG_URL } from "@/constants/links";

const emailTailwindConfig = {
  theme: {
    extend: {
      fontFamily: {
        sans: ["PP Neue Montreal"],
        mono: ["IBM Plex Mono", "monospace"],
        pixelated: ["PP Neue Bit", "monospace"],
        brand: ["Interact", "monospace"],
      },
      backgroundImage: {
        "custom-thumb": "url('/assets/icons/music/player/needle.svg')",
      },
      backgroundColor: {
        overlay: "rgba(23, 23, 23, 0.90)",
      },
      borderRadius: {
        xs: "1px",
        "4xl": "32px",
      },
      colors: {
        yellow: "#FDCF74",
        green: "#15803D",
        // custom theme colors intentionally don't reference globals.css for better IDE support

        // We use a background and foreground convention for colors
        // "foreground" values are always used for the text/icon color of a component.
        primary: {
          DEFAULT: "#FAFAFA",
          foreground: "#171717",
          hover: "#C6C6C6",
          active: "#7B7B7B",
        },
        secondary: {
          DEFAULT: "#262626",
          foreground: "#FAFAFA",
          hover: "#303030",
          active: "#3A3A3A",
        },
        background: {
          DEFAULT: "#1E1E1E",
        },
        foreground: {
          DEFAULT: "#FAFAFA",
        },
        destructive: {
          DEFAULT: "#E57B7A",
          foreground: "#FAFAFA",
        },
        muted: {
          DEFAULT: "#3A3A3A",
          foreground: "#A3A3A3",
        },
        accent: {
          DEFAULT: "#3A3A3A",
          foreground: "#C6C6C6",
        },
        input: {
          DEFAULT: "#303030",
        },
        border: {
          DEFAULT: "#303030",
        },
        popover: {
          DEFAULT: "#3A3A3A",
          foreground: "#FAFAFA",
        },
        card: {
          DEFAULT: "#262626",
          foreground: "#FAFAFA",
        },
        ring: {
          DEFAULT: "#A3A3A3",
        },
        brand: {
          DEFAULT: "#F5F89E",
        },
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "infinite-slide-left": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-100%)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "infinite-slide-left": "infinite-slide-left 40s linear infinite",
        "spin-slow": "spin 20s linear infinite",
      },
      gridTemplateColumns: {
        emojiSearchGrid: "repeat(auto-fill, minmax(30px, 1fr))",
      },
      spacing: {
        13: "52px",
        15: "60px",
        18: "72px",
        19: "76px",
        25: "100px",
        30: "120px",
        35: "140px",
        45: "180px",
        50: "200px",
        75: "300px",
        100: "400px",
        125: "500px",
        150: "600px",
        200: "800px",
        225: "900px",
      },
      lineHeight: {
        normal: "normal",
        1.4: "22.4px",
        1.6: "25.6px",
      },
      letterSpacing: {
        normal: "normal",
        0.05: "0.8px",
        0.1: "1.6px",
      },
      screens: {
        "3xs": "360px",
        "2xs": "460px",
        xs: "560px",
        sm: "650px",
        md: "1024px",
        lg: "1280px",
        xl: "1728px",
        "2xl": "1920px",
        "3xl": "2560px",
      },
      boxShadow: {
        1: "0px 2px 8px rgba(23, 23, 23, 0.25)",
      },
      scale: {
        "99": "0.995",
        "101": "1.01",
      },
      gradientColorStopPositions: {
        0: "0%",
        33: "33%",
        100: "100%",
      },
    },
  },
};

const emailBaseStyles = {
  text: {
    base: {
      fontFamily:
        "PP Neue Montreal, -apple-system, BlinkMacSystemFont, sans-serif",
      fontSize: "16px",
      lineHeight: "24px",
    },
    muted: {
      fontSize: "14px",
      color: "inherit",
    },
    small: {
      fontSize: "12px",
    },
  },
  spacing: {
    container: {
      padding: "48px 24px",
    },
    section: {
      marginBottom: "16px",
    },
  },
  container: {
    borderRadius: "8px",
    padding: "16px",
  },
  link: {
    textDecoration: "underline",
  },
};

const emailColorSchemes = {
  light: {
    body: {
      background: "#ffffff",
      text: "#171717",
    },
    container: {
      background: "#3a3a3a",
      text: "#171717",
    },
    muted: {
      text: "#737373",
      link: "#737373",
    },
    divider: "#c6c6c6",
    link: "#171717",
  },
  dark: {
    body: {
      background: "#1E1E1E",
      text: "#FAFAFA",
    },
    container: {
      background: "#262626",
      text: "#FAFAFA",
    },
    muted: {
      text: "#A3A3A3",
    },
    divider: "#3A3A3A",
    link: "#FAFAFA",
  },
};

const createEmailBaseStyles = () => `
    :root {
      color-scheme: light;
    }
  
    /* Default light mode styles */
    .email-body {
      background-color: ${emailColorSchemes.light.body.background} !important;
      color: ${emailColorSchemes.light.body.text} !important;
    }
    .email-container {
      background-color: ${emailColorSchemes.light.container.background} !important;
    }
    .email-divider {
      border-color: ${emailColorSchemes.light.divider} !important;
    }
    .email-muted {
      color: ${emailColorSchemes.light.muted.text} !important;
    }
    .email-link {
      color: ${emailColorSchemes.light.link} !important;
    }
    .email-link-muted {
      color: ${emailColorSchemes.light.muted.link} !important;
    }

  
    /* Dark mode styles */
    @media (prefers-color-scheme: dark) {
      .email-body {
        background-color: ${emailColorSchemes.dark.body.background};
        color: ${emailColorSchemes.light.body.text};
      }
      .email-container {
        background-color: ${emailColorSchemes.dark.container.background};
      }
      .email-divider {
        border-color: ${emailColorSchemes.dark.divider};
      }
      .email-muted {
        color: ${emailColorSchemes.dark.muted.text};
      }
      .email-link {
        color: ${emailColorSchemes.dark.link};
      }
      .email-link-muted {
        color: ${emailColorSchemes.dark.muted.text};
      }
    }

            /* Apple Mail specific */
        :root {
          color-scheme: light !important;
        }
  

  `;

interface EmailHeadProps {
  children?: React.ReactNode;
}

// Shared email components configuration
const emailComponents = {
  EmailHead: ({ children }: EmailHeadProps) => (
    <Head>
      <meta name="color-scheme" content="light" />
      <meta name="supported-color-schemes" content="light" />

      <style>{createEmailBaseStyles()}</style>
      {children}
    </Head>
  ),
  EmailLogo: ({ className = "" }: { className?: string }) => (
    <>
      {/* Light mode logo */}
      <img
        src="https://catalog.works/assets/icons/logos/catalog/logo-dark.png"
        width="48"
        height="48"
        alt="Catalog Logo"
        className={`${className} logo-image-light`}
        style={{ display: "block" }}
      />

      {/* Dark mode logo */}
      <img
        src="https://catalog.works/assets/icons/logos/catalog/logo-light.png"
        width="48"
        height="48"
        alt="Catalog Logo"
        className={`${className} logo-image-dark`}
        style={{ display: "none" }}
      />

      {/* Outlook fallback */}
      <div
        // biome-ignore lint/security/noDangerouslySetInnerHtml: would you shut up man
        dangerouslySetInnerHTML={{
          __html:
            '<!--[if mso]>\
        <img\
          src="https://catalog.works/assets/icons/logos/catalog/logo-dark.png"\
          width="48"\
          height="48"\
          alt="Catalog Logo"\
          style="display: block;"\
        />\
        <![endif]-->',
        }}
      />
    </>
  ),
};

const emailButtonClassStyles =
  "no-underline text-center inline-block items-center bg-neutral-800 text-neutral-50 text-[14px] font-medium leading-[36px] rounded-xl h-[36px] max-w-[400px] min-w-[100px] px-4";

const emailMutedLinkClassStyles = "text-neutral-400 text-xs font-normal";
const emailMutedLinkUnderlineClassStyles =
  "text-neutral-400 text-xs font-normal underline";

interface CreatorOnboardingEmailProps {
  invitedByUserHandle: string;
  recipientName: string;
  isLabel: boolean;
}

export const CreatorOnboardingEmail = ({
  invitedByUserHandle,
  recipientName,
  isLabel,
}: CreatorOnboardingEmailProps) => {
  const signupUrl = `${CATALOG_URL}signup?utm_source=admin_dashboard_invite&utm_medium=email&utm_campaign=onboarding_v1&user_type=${isLabel ? "label" : "artist"}`;

  return (
    <Tailwind config={emailTailwindConfig}>
      <Html>
        <emailComponents.EmailHead>
          <Font
            fontFamily="PP Neue Montreal"
            fontWeight={400}
            webFont={{
              url: "https://catalog.works/assets/fonts/NeueMontreal/PPNeueMontreal-Regular.woff2",
              format: "woff2",
            }}
            fontStyle="normal"
            fallbackFontFamily="sans-serif"
          />
          <Font
            fontFamily="PP Neue Montreal"
            fontWeight={500}
            webFont={{
              url: "https://catalog.works/assets/fonts/NeueMontreal/PPNeueMontreal-Medium.woff2",
              format: "woff2",
            }}
            fontStyle="normal"
            fallbackFontFamily="sans-serif"
          />
          <Font
            fontFamily="PP Neue Montreal"
            fontWeight={600}
            webFont={{
              url: "https://catalog.works/assets/fonts/NeueMontreal/PPNeueMontreal-SemiBold.woff2",
              format: "woff2",
            }}
            fontStyle="normal"
            fallbackFontFamily="sans-serif"
          />
        </emailComponents.EmailHead>
        <Preview> Welcome to Catalog!</Preview>
        <Body
          className="email-body max-w-[480px] bg-[#ffffff]"
          style={emailBaseStyles.text.base}
        >
          <Container style={emailBaseStyles.spacing.container}>
            <Section style={emailBaseStyles.spacing.section}>
              <emailComponents.EmailLogo className="mb-6" />

              <Text className="text-base">
                Hello{recipientName ? ` ${recipientName}` : ""}!
              </Text>
              <Text className="text-base">
                {invitedByUserHandle
                  ? `@${invitedByUserHandle} has invited you to Catalog.`
                  : "You've been invited to Catalog."}
              </Text>

              <Text className="text-base">
                Catalog is a new music ecosystem that makes sharing, earning
                from, and supporting independent music as fast and easy as
                possible.
                <br />
                <br />
                For questions, check our{" "}
                <Link
                  href="https://faq.catalog.community"
                  className="email-link"
                  style={emailBaseStyles.link}
                >
                  FAQ
                </Link>
                , or send us an{" "}
                <Link
                  href="mailto:help@catalog.works"
                  className="email-link"
                  style={emailBaseStyles.link}
                >
                  email
                </Link>
                .
              </Text>
            </Section>

            <Section style={emailBaseStyles.spacing.section}>
              <Link
                className={emailButtonClassStyles}
                href={`${signupUrl}&utm_content=cta_button`}
              >
                Accept invite
              </Link>
            </Section>

            <Section>
              <Text className={emailMutedLinkClassStyles}>
                If you can&apos;t click the button above,{" "}
                <Link
                  href={`${signupUrl}&utm_content=cta_link`}
                  className={emailMutedLinkUnderlineClassStyles}
                >
                  use this link
                </Link>
              </Text>
            </Section>
          </Container>
        </Body>
      </Html>
    </Tailwind>
  );
};

CreatorOnboardingEmail.PreviewProps = {
  invitedByUserHandle: "computerdata",
  recipientName: "Marcel Dettmann",
} as CreatorOnboardingEmailProps;
