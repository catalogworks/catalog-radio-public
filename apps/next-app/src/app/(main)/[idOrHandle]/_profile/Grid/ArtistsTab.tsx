// Components
import { ArtistsGrid } from "./ArtistsGrid";

// Utils
import { getArtistsTabById } from "@/utils/api/profiles";

// Types
import type { Address } from "viem";

type ArtistsTabProps = {
  userId: Address;
};

export const ArtistsTab = async ({ userId }: ArtistsTabProps) => {
  const artists = await getArtistsTabById(userId);

  return <ArtistsGrid artists={artists} />;
};
