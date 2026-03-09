// Components
import { Avatar } from "@/components/Avatar/Avatar";
import { Text } from "@/components/ui/Typography";

// Types
import type { ArtistSearchResult } from "@/types/users";

export const ArtistResult = ({ artist }: { artist: ArtistSearchResult }) => {
  const { id, name, handle, isNewArtist, email, picture_uri } = artist;

  return (
    <div className="flex w-full shrink items-center gap-x-3 font-sans font-normal">
      <Avatar
        userId={id}
        username={name}
        src={picture_uri}
        className="h-6 w-6"
      />
      {!isNewArtist ? (
        <div className="flex min-w-0 shrink flex-col">
          <Text className="truncate text-sm">{name}</Text>
          {handle && (
            <Text className="truncate text-sm text-muted-foreground">
              @{handle}
            </Text>
          )}
        </div>
      ) : email ? (
        <div className="flex min-w-0 shrink flex-col">
          <Text className="truncate text-sm">{name}</Text>
          <Text className="truncate text-sm">{email}</Text>
        </div>
      ) : null}
    </div>
  );
};
