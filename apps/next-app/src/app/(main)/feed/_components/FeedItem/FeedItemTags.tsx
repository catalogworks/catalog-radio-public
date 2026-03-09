// Components
import { Text } from "@/components/ui/Typography";
import { Tag } from "@/components/Tag";

// Utils
import { getRecordTags } from "@/utils/selectors/record";

// Constants
import { FOLLOWING_FEED, HOME_PAGE } from "@/constants/mixpanel";

// Types
import type { PlayableRecord, RecordWithTags } from "@/types/selectors";

type FeedItemTagsProps = { record: PlayableRecord };

export const FeedItemTags = ({ record }: FeedItemTagsProps) => {
  // @ts-ignore // TODO — use proper types
  const parentRelease = record.track?.release[0];
  // @ts-ignore // TODO — use proper types
  const genre = record.release?.release_genre ?? parentRelease?.release_genre;
  const recordTags = getRecordTags(record as RecordWithTags); // returns track or release tags
  const tags = genre ? [genre, ...recordTags] : recordTags; // prefix genre (if available)

  if (parentRelease) tags.push(...getRecordTags({ release: parentRelease })); // add release tags (if available)

  return (
    <Text variant="textSmall" className="text-muted-foreground">
      {tags.map((tag, i) => (
        <Tag
          key={tag.id}
          tag={tag}
          page={HOME_PAGE}
          location={FOLLOWING_FEED}
          showComma={i !== tags.length - 1}
          className="hover:text-primary-hover"
        />
      ))}
    </Text>
  );
};
