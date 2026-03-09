// Components
import { CommandGroup } from "@/components/ui/Command";
import { UserResult } from "../results/UserResult";

// Types
import {
  type SearchResult,
  SearchResultIndexUid,
  SearchTabs,
} from "@/types/search";
import type { UserHit } from "@catalogworks/search-utils/hits";
import type { MultiSearchResult } from "meilisearch";

const { USER } = SearchResultIndexUid;
const { CREATORS } = SearchTabs;

type ArtistsAndLabelsProps = {
  creatorResults: MultiSearchResult<UserHit> | null;
  handleResultClick: (
    result: SearchResult,
    indexName: SearchResultIndexUid,
  ) => void;
  showHeading?: boolean;
};

export const ArtistsAndLabels = ({
  creatorResults,
  handleResultClick,
  showHeading = false,
}: ArtistsAndLabelsProps) =>
  !!creatorResults?.hits.length && (
    <CommandGroup heading={showHeading ? CREATORS : undefined} className="px-0">
      {creatorResults?.hits.map((hit) => (
        <UserResult
          key={hit.id}
          hit={hit}
          onSelect={() => handleResultClick(hit, USER)}
        />
      ))}
    </CommandGroup>
  );
