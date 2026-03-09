// Components
import { FeaturedRelease } from "./FeaturedRelease";
import { FeaturedStory } from "./FeaturedStory";

// Types
import type {
  FeaturedItem as FeaturedItemType,
  FeaturedStory as FeaturedStoryType,
} from "@/types/selectors";

type FeaturedItemProps = { item: FeaturedItemType };

export const FeaturedItem = ({ item }: FeaturedItemProps) => {
  switch (item.type) {
    case "release":
      if (!item.release) return null;
      return (
        <FeaturedRelease
          id={item.id}
          release={item.release}
          description={item.description}
          imagePosition={item.image_position}
        />
      );
    case "story":
      if (!item.title || !item.url || !item.description || !item.image_uri)
        return null;
      return (
        <FeaturedStory
          id={item.id}
          story={item as FeaturedStoryType}
          imagePosition={item.image_position}
        />
      );
  }
};
