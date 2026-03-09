// Components
import { CommandGroup } from "@/components/ui/Command";
import { ReleaseResult } from "../results/ReleaseResult";

// Types
import {
  type SearchResult,
  SearchResultIndexUid,
  SearchTabs,
} from "@/types/search";
import type { ReleaseHit } from "@catalogworks/search-utils/hits";
import type { MultiSearchResult } from "meilisearch";

const { RELEASE } = SearchResultIndexUid;
const { RELEASES } = SearchTabs;

type ReleasesProps = {
  releaseResults: MultiSearchResult<ReleaseHit> | null;
  handleResultClick: (
    result: SearchResult,
    indexName: SearchResultIndexUid,
  ) => void;
  showHeading?: boolean;
};

export const Releases = ({
  releaseResults,
  handleResultClick,
  showHeading = false,
}: ReleasesProps) =>
  !!releaseResults?.hits.length && (
    <CommandGroup heading={showHeading ? RELEASES : undefined} className="px-0">
      {releaseResults?.hits.map((hit) => (
        <ReleaseResult
          key={hit.id}
          hit={hit}
          onSelect={() => handleResultClick(hit, RELEASE)}
        />
      ))}
    </CommandGroup>
  );
