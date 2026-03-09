// Components
import { Text } from "@/components/ui/Typography";
import Link from "next/link";
import { ScrubbableCoverArt } from "./ScrubbableCoverArt";

// Utils
import { flattenPlayableTrack } from "@/utils/selectors/track";
import { cn } from "@/utils/tailwind";

// Types
import type { Tracks, Users } from "@/gql/types/__generated__/hasura/graphql";

const Comma = () => (
  <Text variant="textSmall" className="mr-[1px] text-muted-foreground">
    ,&nbsp;
  </Text>
);

type CreatorLinkProps = {
  creator: Partial<Users>;
  showComma: boolean;
  isLast?: boolean;
};

const CreatorLink = ({ creator, showComma, isLast }: CreatorLinkProps) => (
  <>
    <Link href={`/${creator.handle}`} className={cn(isLast && "min-w-0")}>
      <Text
        variant="textSmall"
        className={cn(
          "max-w-[96px] md:max-w-[128px] text-[var(--palette-muted-foreground)] hover:underline",
          isLast ? "truncate" : "whitespace-nowrap",
        )}
      >
        {creator.name}
      </Text>
    </Link>
    {showComma && <Comma />}
  </>
);

type TrackInfoProps = { track: Tracks };

export const TrackInfo = ({ track }: TrackInfoProps) => {
  const {
    title,
    creator,
    displayedCollaborators,
    showCreator,
    artworkSrc,
    artworkAlt,
    path,
  } = flattenPlayableTrack(track);

  return (
    <div className="flex min-w-fit items-center gap-2 sm:gap-4">
      <ScrubbableCoverArt artworkSrc={artworkSrc} artworkAlt={artworkAlt} />
      <div className="flex flex-col justify-center overflow-hidden sm:w-28">
        <Link href={`/${path}`} className="w-fit max-w-full">
          <Text
            variant="textSmall"
            className="max-w-24 truncate hover:underline md:max-w-32"
          >
            {title}
          </Text>
        </Link>
        <div className="flex overflow-hidden">
          {showCreator && (
            <CreatorLink
              creator={creator}
              showComma={!!displayedCollaborators.length}
              isLast={!displayedCollaborators.length}
            />
          )}
          {displayedCollaborators?.map(({ id, user }, i) => (
            <CreatorLink
              key={id}
              creator={user}
              showComma={i !== displayedCollaborators.length - 1}
              isLast={i === displayedCollaborators.length - 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
