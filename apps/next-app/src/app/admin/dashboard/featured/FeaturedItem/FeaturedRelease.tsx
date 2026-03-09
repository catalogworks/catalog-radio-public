// Components
import { headingVariants, Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { RemoveButton } from "./RemoveButton";
import Image from "next/image";
import Link from "next/link";

// Utils
import { getDisplayedCollaborators } from "@/utils/collaborators";
import { getRecordArtwork, getRecordTags } from "@/utils/selectors/record";
import { getReleasePath } from "@/utils/selectors/release";
import { getRequestCookie } from "@/utils/api/session";
import { getOptimizedImageUrl } from "@/utils/images";
import { getTracksText } from "@/utils/strings";
import { cookies } from "next/headers";
import { cn } from "@/utils/tailwind";

// Types
import type { FeaturedRelease as FeaturedReleaseType } from "@/types/selectors";

type FeaturedReleaseProps = {
  id: string;
  release: FeaturedReleaseType;
  description: string;
  imagePosition: "top" | "center" | "bottom";
};

export const FeaturedRelease = async ({
  id,
  release,
  description,
  imagePosition,
}: FeaturedReleaseProps) => {
  const creator = release?.creator;
  const numTracks = release?.tracks_aggregate?.aggregate?.count;
  const { artworkSrc, artworkAlt } = getRecordArtwork({ release });
  const path = getReleasePath(release);
  const tags = getRecordTags({ release });
  const displayedCollaborators = getDisplayedCollaborators({ release });

  const optimizedArtworkSrc = getOptimizedImageUrl({
    imageUri: artworkSrc,
    options: { width: 500, height: 500 },
  });

  const session = await getRequestCookie(await cookies());

  return (
    <div className="flex gap-4">
      <Link href={`/${path}`} target="_blank">
        <Image
          src={optimizedArtworkSrc}
          alt={artworkAlt}
          width={237}
          height={237}
          className="rounded-lg"
        />
      </Link>
      <div className="flex flex-col gap-2">
        <Link
          href={`/${path}`}
          target="_blank"
          className={cn(
            headingVariants({ variant: "h3" }),
            "hover:underline w-fit",
          )}
        >
          {release?.title}
        </Link>
        <div className="-mt-1 truncate text-muted-foreground">
          {!creator?.is_label && (
            <Link
              href={`/${creator?.handle}`}
              target="_blank"
              className={cn(
                headingVariants({ variant: "h5" }),
                "text-muted-foreground hover:underline",
              )}
            >
              {creator?.name}
            </Link>
          )}
          {displayedCollaborators?.map(({ user }, i) => (
            <Text variant="caption" key={user.id}>
              {(!creator?.is_label || i !== 0) && ", "}
              <Link
                href={`/${user.handle}`}
                target="_blank"
                className="hover:underline"
              >
                {user.name}
              </Link>
            </Text>
          ))}
        </div>
        <Text variant="caption" className="uppercase text-accent-foreground">
          {/* // TODO - add release duration */}
          RELEASE • {`${numTracks} ${getTracksText(numTracks)}`}
        </Text>
        <Text variant="textSmall" className="text-muted-foreground">
          {description}
        </Text>
        <Text variant="caption">
          {tags.map(({ id, name }, index) => (
            <span key={id}>
              <Link
                href={`/explore?tagId=${id}`}
                target="_blank"
                className="underline hover:text-primary-hover"
              >
                {name}
              </Link>
              {index !== tags.length - 1 && ", "}
            </span>
          ))}
        </Text>
        <Text variant="caption" className="text-muted-foreground">
          Image position: {imagePosition}
        </Text>
        <div className="flex gap-2">
          <Button variant="icon" size="iconSmall" disabled>
            <Image
              src="/assets/icons/misc/edit.svg"
              alt="Edit featured item"
              width={16}
              height={16}
            />
          </Button>
          <RemoveButton id={id} jwt={session?.jwt} />
        </div>
      </div>
    </div>
  );
};
