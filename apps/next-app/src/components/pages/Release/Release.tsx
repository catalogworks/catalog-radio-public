// Components
import { BuyShareButtons } from "@/components/pages/Release/Details/BuyShareButtons/BuyShareButtons";
import { TrackList } from "@/components/pages/Release/Tracks/TrackList";
import { Details } from "@/components/pages/Release/Details/Details";
import { Hero } from "@/components/pages/Release/Hero/Hero";

// Types
import type { RecordPageRecord } from "@/types/selectors";
import type { Address } from "viem";

export const Release = (
  props: RecordPageRecord & {
    releaseShortUrl?: string;
    recentSupporter?: Address;
    isPrivateOrScheduled: boolean;
  },
) => {
  return (
    <div className="duration-350 my-15 flex w-screen flex-grow flex-col animate-in fade-in-50">
      <Hero {...props} />
      {/* only show buy/share buttons in this section on mobile */}
      <div className="inline px-4 2xs:hidden">
        <BuyShareButtons {...props} />
      </div>
      <div className="flex flex-grow border-[var(--palette-border)] bg-[var(--palette-background)] px-4 pb-25 pt-8 xs:border-t">
        <div className="mx-auto flex w-full flex-grow flex-col justify-between gap-8 2xs:flex-row md:max-w-[1250px] 2xl:max-w-[1350px]">
          <TrackList {...props} />
          <Details {...props} />
        </div>
      </div>
    </div>
  );
};
