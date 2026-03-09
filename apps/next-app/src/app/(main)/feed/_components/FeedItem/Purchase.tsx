// Components
import { Text, textVariants } from "@/components/ui/Typography";
import { cn } from "@/utils/tailwind";
import Link from "next/link";

// Constants
import { RELEASE_TYPE } from "@/constants/release";
const { EP, COMPILATION } = RELEASE_TYPE;

// Utils
import { constructFeedReferralLink } from "@/utils/referralRewards";

// Types
import type { FeedItem as FeedEvent } from "@/types/feed";

export const Purchase = ({ item }: { item: FeedEvent }) => {
  const type = item.release?.type as RELEASE_TYPE;
  return (
    <div className="flex flex-wrap gap-x-1">
      <Link
        href={constructFeedReferralLink(`/${item.user.handle}`, item)}
        className={cn(textVariants({ variant: "text" }), "hover:underline")}
      >
        {item.user.name}
      </Link>
      <Text className="text-foreground-dim">
        {item.track ? (
          "bought a track"
        ) : (
          <>
            bought {type === COMPILATION ? "a" : "an"}{" "}
            {type === EP ? EP : type.toLowerCase()}
          </>
        )}
      </Text>
    </div>
  );
};
