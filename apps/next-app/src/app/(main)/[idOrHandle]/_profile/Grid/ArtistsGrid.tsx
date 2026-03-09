// Components
import { ArtistGridItem } from "@/components/Grid/ArtistGridItem";

// Types
import type { GridArtist } from "@/types/selectors";

type ArtistsGridProps = { artists: GridArtist[] };

export const ArtistsGrid = ({ artists }: ArtistsGridProps) => (
  <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 md:grid-cols-4">
    {artists.map((artist) => (
      <ArtistGridItem key={artist.id} artist={artist} />
    ))}
  </div>
);
