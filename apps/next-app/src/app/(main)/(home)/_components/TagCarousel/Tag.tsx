// Components
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";

// Utils
import { trackClientEvent } from "@/utils/events/client";

// Constants
import { LINK_CLICKED, TAG_CAROUSEL, HOME_PAGE } from "@/constants/mixpanel";

// Types
import type { Tag as TagType } from "@/types/selectors";

type TagProps = { tag: TagType };

export const Tag = ({ tag }: TagProps) => {
  const trackTagClick = () => {
    trackClientEvent(LINK_CLICKED, {
      type: "tag",
      path: `/explore?tagId=${tag.id}`,
      tag,
      page: HOME_PAGE,
      location: TAG_CAROUSEL,
    });
  };

  return (
    <Link href={`/explore?tagId=${tag.id}`} onClick={trackTagClick} passHref>
      <Badge variant="flat">{tag.name}</Badge>
    </Link>
  );
};
