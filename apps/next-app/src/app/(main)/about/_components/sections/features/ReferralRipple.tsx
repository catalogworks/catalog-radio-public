// Components
import { Ripple } from "@/components/magic-ui/Ripple";
import Image from "next/image";

export const ReferralRipple = () => (
  <div className="relative flex h-full w-full items-center justify-center rounded-2xl p-8">
    <Image
      src="/assets/about/feature-cards/referral-rewards/referrer.svg"
      alt="Referrer"
      width={48}
      height={48}
      className="animate gradient-pulse-slow"
    />
    <Ripple
      mainCircleSize={100}
      mainCircleOpacity={1}
      numCircles={5}
      className="absolute inset-0"
    />
  </div>
);
