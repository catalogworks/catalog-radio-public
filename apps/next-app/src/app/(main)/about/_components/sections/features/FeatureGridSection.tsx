// Components
import { DualPercentageAnimation } from "./DualPercentageAnimation";
import { ExportEmailsAnimation } from "./ExportEmailsAnimation";
import { ReleaseStatusMarquee } from "./ReleaseStatusMarquee";
import { ScatteredIcons } from "./ScatteredIcons";
import { ReferralRipple } from "./ReferralRipple";
import { FeatureCard } from "./FeatureCard";
import { SplitCard } from "./SplitCard";

// Constants
import {
  EARN_100_PERCENT,
  EMAIL_EXPORT,
  FEATURE_CARDS,
  FLEXIBLE_CONTROL,
  REFERRAL_REWARDS,
  RELEASE_STATUS,
  SPLITS,
} from "@/constants/about";

type FeatureTitle = (typeof FEATURE_CARDS)[number]["title"];

const renderVisual = (featureTitle: FeatureTitle) => {
  switch (featureTitle) {
    case EARN_100_PERCENT.title:
      return <DualPercentageAnimation />;
    case REFERRAL_REWARDS.title:
      return <ReferralRipple />;
    case RELEASE_STATUS.title:
      return <ReleaseStatusMarquee />;
    case FLEXIBLE_CONTROL.title:
      return <ScatteredIcons />;
    case EMAIL_EXPORT.title:
      return <ExportEmailsAnimation />;
    case SPLITS.title:
      return <SplitCard />;
  }
};

export const FeatureGridSection = () => (
  <section className="grid w-full grid-cols-1 gap-x-6 gap-y-16 px-4 sm:px-10 md:grid-cols-2">
    {FEATURE_CARDS.map(({ title, description }) => (
      <FeatureCard key={title} title={title} description={description}>
        {renderVisual(title)}
      </FeatureCard>
    ))}
  </section>
);
