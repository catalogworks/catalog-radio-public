import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        pixelated: ["var(--font-pp-neue-bit)", "mono"],
        sans: ["var(--font-pp-neue-montreal)", "sans-serif"],
        mono: ["var(--font-ibm-plex)", "monospace"],
        brand: ["var(--font-interact)", "mono"],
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
        success: "#6CB587",
        // custom theme colors intentionally don't reference globals.css for better IDE support

        // We use a background and foreground convention for colors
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
          dim: "#BCBCBC",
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
          brighter: "#737373",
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
        sidebar: {
          background: "#1E1E1E",
          foreground: "#FAFAFA",
          primary: "#FAFAFA",
          primaryForeground: "#171717",
          accent: "#3A3A3A",
          accentForeground: "#fafafa",
          border: "#303030",
          ring: "#A3A3A3",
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
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "infinite-slide-left": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-100%)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(calc(-100% - var(--gap)))" },
        },
        "marquee-vertical": {
          from: { transform: "translateY(0)" },
          to: { transform: "translateY(calc(-100% - var(--gap)))" },
        },
        ripple: {
          "0%": {
            transform: "translate(-50%, -50%) scale(0.9)",
            filter: "saturate(0%)",
          },
          "15%": {
            transform: "translate(-50%, -50%) scale(0.9)",
            filter: "saturate(0%)",
          },
          "40%": {
            transform: "translate(-50%, -50%) scale(1.1)",
            filter: "saturate(100%)",
          },
          "80%": {
            transform: "translate(-50%, -50%) scale(1.1)",
            filter: "saturate(100%)",
          },
          "100%": {
            transform: "translate(-50%, -50%) scale(0.9)",
            filter: "saturate(0%)",
          },
        },
        "slide-left": {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-30%)" },
        },
        "slide-right": {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(30%)" },
        },
        "slide-in-from-right": {
          from: {
            opacity: "0",
            transform: "translateX(20px)",
          },
          to: {
            opacity: "1",
            transform: "translateX(0)",
          },
        },
        "slide-out-to-left": {
          from: {
            opacity: "1",
            transform: "translateX(0)",
          },
          to: {
            opacity: "0",
            transform: "translateX(-20px)",
          },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "infinite-slide-left": "infinite-slide-left 40s linear infinite",
        "fade-in": "fade-in 0.2s ease-in-out forwards",
        "fade-in-slow": "fade-in 1s ease-in-out forwards",
        "fade-in-slower": "fade-in 2s ease-in-out forwards",
        "fade-in-up-slow": "fade-in-up 1s ease-in-out forwards",
        marquee: "marquee var(--duration) linear infinite",
        "marquee-vertical": "marquee-vertical var(--duration) linear infinite",
        ripple:
          "ripple var(--duration, 7s) ease calc(var(--i, 0) * 0.2s) infinite",
        "slide-left": "slide-left 70s linear infinite alternate",
        "slide-right": "slide-right 70s linear infinite alternate",
        "spin-slow": "spin 15s linear infinite",
        "slide-in-from-right-slow":
          "slide-in-from-right 750ms ease-out forwards",
        "slide-out-to-left-slow": "slide-out-to-left 300ms ease-out forwards",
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
        90: "360px",
        100: "400px",
        125: "500px",
        128: "512px",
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
      transitionDuration: {
        "6000": "6000ms",
        "30000": "30000ms",
      },
    },
  },

  safelist: [
    ...Array.from({ length: 20 }, (_, i) => `z-[${i + 1}]`), // Generates z-1 through z-20
  ],
  plugins: [require("@tailwindcss/forms"), require("tailwindcss-animate")],
};
export default config;
