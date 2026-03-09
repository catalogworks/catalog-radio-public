// Components
import { FeatureGridSection } from "@/app/(main)/about/_components/sections/features/FeatureGridSection";
import { MusicEnjoyersSection } from "@/app/(main)/about/_components/sections/music-enjoyers/MusicEnjoyersSection";
import { RecordPagePreviewVideo } from "@/app/(main)/about/_components/sections/RecordPagePreviewVideo";
import { HeroIntroSection } from "@/app/(main)/about/_components/sections/hero/HeroIntroSection";
import { LinerNotes } from "@/app/(main)/about/_components/sections/stories/LinerNotes";
import { HeroSection } from "@/app/(main)/about/_components/sections/hero/HeroSection";
import { GetStarted } from "@/app/(main)/about/_components/sections/GetStarted";
import { FAQSection } from "@/app/(main)/about/_components/sections/FAQSection";
import { MotionProvider } from "@/app/(main)/about/_components/MotionProvider";

export const About = () => (
  <MotionProvider>
    <div data-nosnippet className="w-full">
      <HeroSection />
      <div className="scroll mx-auto flex w-full max-w-[1380px] flex-col items-center gap-y-30 overflow-x-hidden pb-50 pt-30 sm:gap-y-40 sm:py-50 md:gap-y-50">
        <RecordPagePreviewVideo />
        <HeroIntroSection />
        <FeatureGridSection />
        <MusicEnjoyersSection />
        <LinerNotes />
        <GetStarted />
        <FAQSection />
      </div>
    </div>
  </MotionProvider>
);
