// Components
import { Text } from "@/components/ui/Typography";
import { RecordArtists } from "@/components/Grid/RecordArtists";

// Constants
import { RELEASE_TYPE } from "@/constants/release";
const { SINGLE, EP, COMPILATION } = RELEASE_TYPE;

// Types
import type { FeedItem as FeedEvent } from "@/types/feed";
import type { PlayableRecord } from "@/types/selectors";

type NewReleaseProps = { item: FeedEvent };

export const NewRelease = ({ item }: NewReleaseProps) => {
  const type = item.release?.type as RELEASE_TYPE;
  return (
    <Text className="text-foreground-dim">
      <span className="inline-block min-w-0 max-w-full overflow-visible">
        <RecordArtists
          as="span"
          variant="text"
          record={item as PlayableRecord}
          className="inline-block !overflow-visible !whitespace-normal"
        />
      </span>{" "}
      released {[SINGLE, COMPILATION].includes(type) ? "a" : "an"}{" "}
      {type === EP ? EP : type.toLowerCase()}
    </Text>
  );
};
