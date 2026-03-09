// Components
import Link from "next/link";

// Utils
import { trackClientEvent } from "@/utils/events/client";
import { cn } from "@/utils/tailwind";

// Hooks
import { usePageName } from "@/hooks/usePageName";

// Constants
import {
  ADMIN_CATALOG_SELECTS_PAGE,
  ADMIN_FEATURED_PAGE,
  LINK_CLICKED,
  type MixpanelLocation,
  type MixpanelPage,
} from "@/constants/mixpanel";

// Types
import type { Tag as TagType } from "@/types/selectors";

type TagProps = {
  tag: TagType;
  page: MixpanelPage;
  location: MixpanelLocation;
  showComma: boolean;
  className?: string;
};

export const Tag = ({
  tag,
  page,
  location,
  showComma,
  className,
}: TagProps) => {
  const isOnAdminPage = [
    ADMIN_CATALOG_SELECTS_PAGE,
    ADMIN_FEATURED_PAGE,
  ].includes(usePageName() ?? "");

  const trackTagClick = (tag: TagType) =>
    !isOnAdminPage &&
    trackClientEvent(LINK_CLICKED, {
      type: "tag",
      path: `/explore?tagId=${tag.id}`,
      tag,
      page,
      location,
    });

  return (
    <span key={tag.id}>
      <Link
        href={`/explore?tagId=${tag.id}`}
        onClick={() => trackTagClick(tag)}
        className={cn("underline hover:text-white", className)}
      >
        {tag.name}
      </Link>
      {showComma && ", "}
    </span>
  );
};
