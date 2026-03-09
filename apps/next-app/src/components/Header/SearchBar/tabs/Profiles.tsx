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
const { PROFILES } = SearchTabs;

type ProfilesProps = {
  listenerResults: MultiSearchResult<UserHit> | null;
  handleResultClick: (
    result: SearchResult,
    indexName: SearchResultIndexUid,
  ) => void;
  hideHeading?: boolean;
};

export const Profiles = ({
  listenerResults,
  handleResultClick,
  hideHeading = false,
}: ProfilesProps) => (
  <CommandGroup heading={hideHeading ? undefined : PROFILES} className="px-0">
    {listenerResults?.hits.map((hit) => (
      <UserResult
        key={hit.id}
        hit={hit}
        onSelect={() => handleResultClick(hit, USER)}
      />
    ))}
  </CommandGroup>
);
