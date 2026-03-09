// Components
import { Text } from "@/components/ui/Typography";
import Link from "next/link";
import { DownloadButton } from "@/components/Buttons/DownloadButton";
import { Avatar } from "@/components/Avatar/Avatar";
import { FeedItemRecord } from "./FeedItemRecord";
import { NewRelease } from "./NewRelease";
import { Purchase } from "./Purchase";

// Utils
import { getOptimizedImageUrl } from "@/utils/images";
import { formatTimeAgo } from "@/utils/date";
import { constructFeedReferralLink } from "@/utils/referralRewards";

// Types
import type { PlayableRecord, PlayableTrack } from "@/types/selectors";
import { FeedItemType, type FeedItem as FeedEvent } from "@/types/feed";

const ItemAction = ({ item }: { item: FeedEvent }) => {
  switch (item.type) {
    case FeedItemType.Purchase:
      return <Purchase item={item} />;
    case FeedItemType.Release:
      return <NewRelease item={item} />;
    default:
      return null;
  }
};

const Dot = () => <div className="my-auto h-1 w-1 bg-muted-foreground" />;

const Timestamp = ({ timestamp }: { timestamp: string }) => (
  <div className="mr-2 flex items-center gap-2 max-sm:hidden">
    <Dot />
    <Text className="text-muted-foreground">{formatTimeAgo(timestamp)}</Text>
  </div>
);

type FeedItemProps = { item: FeedEvent; queue: PlayableTrack[] };

export const FeedItem = ({ item, queue }: FeedItemProps) => (
  <div className="flex flex-col gap-4 rounded-3xl bg-card p-5">
    <div className="flex">
      <div className="my-auto flex items-center gap-2">
        <Link
          href={constructFeedReferralLink(`/${item.user.handle}`, item)}
          passHref
        >
          <Avatar
            userId={item.user.id}
            username={item.user.name}
            src={getOptimizedImageUrl({
              imageUri: item.user.picture_uri,
              isAvatar: true,
            })}
          />
        </Link>
        <ItemAction item={item} />
        <Timestamp timestamp={item.timestamp} />
      </div>
      <DownloadButton
        record={item as PlayableRecord} // TODO — ensure FeedEvent satisfies BuyableRecord & PlayableRecord
        referrerId={
          item.type === FeedItemType.Purchase ? item.user.id : undefined
        }
        variant="outlineSecondary"
        size="sm"
        className="my-auto ml-auto min-w-15"
      />
    </div>
    <FeedItemRecord item={item} queue={queue} />
  </div>
);
