import localFont from "next/font/local";

const PPNeueBit = localFont({
  src: [
    {
      path: "../../public/assets/fonts/PPNeueBit-Regular.woff2",
      weight: "400",
    },
    { path: "../../public/assets/fonts/PPNeueBit-Bold.woff2", weight: "700" },
  ],
  variable: "--font-pp-neue-bit",
});

const PPNeueMontreal = localFont({
  src: [
    {
      path: "../../public/assets/fonts/NeueMontreal/PPNeueMontreal-Light.woff2",
      weight: "300",
    },
    {
      path: "../../public/assets/fonts/NeueMontreal/PPNeueMontreal-Book.woff2",
      weight: "400",
    },
    {
      path: "../../public/assets/fonts/NeueMontreal/PPNeueMontreal-Regular.woff2",
      weight: "450",
    },
    {
      path: "../../public/assets/fonts/NeueMontreal/PPNeueMontreal-Medium.woff2",
      weight: "500",
    },
    {
      path: "../../public/assets/fonts/NeueMontreal/PPNeueMontreal-SemiBold.woff2",
      weight: "600",
    },
    {
      path: "../../public/assets/fonts/NeueMontreal/PPNeueMontreal-Bold.woff2",
      weight: "700",
    },
  ],
  variable: "--font-pp-neue-montreal",
});

const IBMPlex = localFont({
  src: "../../public/assets/fonts/IBMPlexMono-Regular.ttf",
  weight: "400",
  variable: "--font-ibm-plex",
});

const Interact = localFont({
  src: [
    { path: "../../public/assets/fonts/Interact_04_12.woff2", weight: "400" },
    { path: "../../public/assets/fonts/Interact_04_15.woff2", weight: "700" },
  ],
  variable: "--font-interact",
});

export { PPNeueBit, PPNeueMontreal, IBMPlex, Interact };
