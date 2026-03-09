// Components
import { ResultContainer } from "./components/ResultContainer";
import { RecordArtwork } from "./components/RecordArtwork";
import { RecordInfo } from "./components/RecordInfo";

// Utils
import { getArweaveUri, getFilebaseUrl } from "@/utils/links";
import { getOptimizedImageUrl } from "@/utils/images";
import { getArtistsString } from "@/utils/search";

// Types
import type { TrackHit } from "@catalogworks/search-utils/hits";
import { SearchResultIndexUid } from "@/types/search";
const { TRACK } = SearchResultIndexUid;

type TrackResultProps = { hit: TrackHit; onSelect: () => void };

export const TrackResult = ({ hit, onSelect }: TrackResultProps) => {
  const { title, artist, arweave_tx_id_artwork, ipfs_hash_lossy_artwork } = hit;

  const artistString = getArtistsString(hit);
  const artworkSrc = getOptimizedImageUrl({
    imageUri: arweave_tx_id_artwork
      ? getArweaveUri(arweave_tx_id_artwork)
      : getFilebaseUrl(ipfs_hash_lossy_artwork), // fallback to IPFS if there's no arwave artwork
    options: { width: 100, height: 100, imageFit: "cover" },
  });

  return (
    <ResultContainer result={hit} indexName={TRACK} onSelect={onSelect}>
      <RecordArtwork src={artworkSrc} alt={`${title} by ${artist.name}`} />
      <RecordInfo title={title} artists={artistString} />
    </ResultContainer>
  );
};
