// Components
import { ResultContainer } from "./components/ResultContainer";
import { RecordArtwork } from "./components/RecordArtwork";
import { RecordInfo } from "./components/RecordInfo";

// Utils
import { getOptimizedImageUrl } from "@/utils/images";
import { getArtistsString } from "@/utils/search";
import { getArweaveUri } from "@/utils/links";

// Types
import type { ReleaseHit } from "@catalogworks/search-utils/hits";
import { SearchResultIndexUid } from "@/types/search";
const { RELEASE } = SearchResultIndexUid;

type ReleaseResultProps = { hit: ReleaseHit; onSelect: () => void };

export const ReleaseResult = ({ hit, onSelect }: ReleaseResultProps) => {
  const { title, creator, artwork_uri } = hit;

  const artistString = getArtistsString(hit);
  const artworkSrc = getOptimizedImageUrl({
    imageUri: getArweaveUri(artwork_uri),
    options: { width: 100, height: 100, imageFit: "cover" },
  });

  return (
    <ResultContainer result={hit} indexName={RELEASE} onSelect={onSelect}>
      <RecordArtwork src={artworkSrc} alt={`${title} by ${creator.name}`} />
      <RecordInfo title={title} artists={artistString} />
    </ResultContainer>
  );
};
