// Components
import { CommandGroup } from "@/components/ui/Command";
import { TrackResult } from "../results/TrackResult";

// Types
import {
  type SearchResult,
  SearchResultIndexUid,
  SearchTabs,
} from "@/types/search";
import type { TrackHit } from "@catalogworks/search-utils/hits";
import type { MultiSearchResult } from "meilisearch";

const { TRACK } = SearchResultIndexUid;
const { TRACKS } = SearchTabs;

type TracksProps = {
  trackResults: MultiSearchResult<TrackHit> | null;
  handleResultClick: (
    result: SearchResult,
    indexName: SearchResultIndexUid,
  ) => void;
  showHeading?: boolean;
};

export const Tracks = ({
  trackResults,
  handleResultClick,
  showHeading = false,
}: TracksProps) =>
  !!trackResults?.hits.length && (
    <CommandGroup heading={showHeading ? TRACKS : undefined} className="px-0">
      {trackResults?.hits.map((hit) => (
        <TrackResult
          key={hit.id}
          hit={hit}
          onSelect={() => handleResultClick(hit, TRACK)}
        />
      ))}
    </CommandGroup>
  );
