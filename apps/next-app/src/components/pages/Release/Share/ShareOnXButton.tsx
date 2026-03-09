"use client";

// Components
import { buttonVariants } from "@/components/ui/Button";
import Link from "next/link";

// Utils
import {
  getRecordCollaborators,
  getRecordCreator,
} from "@/utils/selectors/record";
import { trackClientEvent } from "@/utils/events/client";
import { cn } from "@/utils/tailwind";

// Hooks
import { usePageName } from "@/hooks/usePageName";

// Constants
import { SHARE_ON_X_BUTTON_PRESSED } from "@/constants/mixpanel";

// Types
import type { PlayableRecord, RecordPageRecord } from "@/types/selectors";

type ShareOnXButtonProps = {
  twitterHref: string;
  record: PlayableRecord | RecordPageRecord;
  location: string;
};

export const ShareOnXButton = ({
  twitterHref,
  record,
  location,
}: ShareOnXButtonProps) => {
  const page = usePageName();

  const trackShareClick = () => {
    const collaborators = getRecordCollaborators(record);
    const creator = getRecordCreator(record);
    trackClientEvent(SHARE_ON_X_BUTTON_PRESSED, {
      ...record,
      creator,
      collaborators,
      location,
      page,
    });
  };

  return (
    <Link
      href={twitterHref}
      onClick={trackShareClick}
      target="_blank"
      className={cn(
        buttonVariants({ variant: "secondary" }),
        "w-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-border",
      )}
    >
      Share on X
    </Link>
  );
};
