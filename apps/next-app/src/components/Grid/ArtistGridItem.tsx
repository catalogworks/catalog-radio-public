// Components
import { Text } from "@/components/ui/Typography";
import { Avatar } from "@/components/Avatar/Avatar";
import Link from "next/link";

// Types
import type { GridArtist } from "@/types/selectors";

type ArtistGridItemProps = { artist: GridArtist };

export const ArtistGridItem = ({ artist }: ArtistGridItemProps) => {
  const { id, name, handle, picture_uri } = artist;
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Link
        href={`/${handle}`}
        passHref
        className="h-full w-full rounded-full hover:opacity-50"
        // h-full w-full are needed for the xxxl size to work (unclear why)
      >
        <Avatar
          userId={id}
          username={handle}
          src={picture_uri}
          size="xxxxl"
          className="h-full w-full"
        />
      </Link>
      <div className="flex w-full flex-col items-center gap-1">
        {/* the group & inline-block are needed to make the text truncate properly w/o an extended hitbox*/}
        <Link
          href={`/${handle}`}
          className="group inline-block max-w-full"
          passHref
        >
          <Text className="block max-w-full overflow-hidden truncate text-ellipsis whitespace-nowrap hover:underline">
            {name}
          </Text>
        </Link>
        <Link
          href={`/${handle}`}
          className="group inline-block max-w-full"
          passHref
        >
          <Text
            variant="caption"
            className="block max-w-full overflow-hidden truncate text-ellipsis whitespace-nowrap text-muted-foreground hover:underline"
          >
            @{handle}
          </Text>
        </Link>
      </div>
    </div>
  );
};
