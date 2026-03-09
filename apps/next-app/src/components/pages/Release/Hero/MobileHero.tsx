// Components
import { Heading } from "@/components/ui/Typography";
import { CreatorLink } from "./CreatorLink";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { getTracksText } from "@/utils/strings";

// Types
import type { RecordPageRecord } from "@/types/selectors";
import type { Address } from "viem";

export const MobileHero = (
  props: RecordPageRecord & { recentSupporter?: Address },
) => {
  const {
    title,
    creator,
    displayedCollaborators,
    showCreator,
    releaseType,
    numTracks,
  } = flattenPlayableRecord(props);

  return (
    <div className="flex flex-col gap-2 2xs:hidden">
      <Heading variant="h4" as="h1" className="text-balance">
        {title}
      </Heading>
      <div className="flex items-center">
        <div className="flex overflow-hidden">
          {showCreator && (
            <CreatorLink
              creator={creator}
              showComma={!!displayedCollaborators?.length}
              isLast={!displayedCollaborators?.length}
              isMobile
            />
          )}
          {displayedCollaborators?.map(({ user }, i) => (
            <CreatorLink
              key={user.id}
              creator={user}
              showComma={i !== displayedCollaborators.length - 1}
              isLast={i === displayedCollaborators.length - 1}
              isMobile
            />
          ))}
        </div>
        <Heading
          as="h5"
          variant="h2"
          className="text-md whitespace-nowrap text-[var(--palette-muted-foreground)]"
        >
          {!props.track && numTracks && numTracks > 1 && (
            // Only show for EPs & albums
            <>
              &nbsp;•&nbsp;
              {releaseType}
              &nbsp;•&nbsp;
              {numTracks}
              {getTracksText(numTracks)}
            </>
          )}
        </Heading>
      </div>
    </div>
  );
};
