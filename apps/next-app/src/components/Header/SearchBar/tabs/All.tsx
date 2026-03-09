// Components
import { CommandGroup } from "@/components/ui/Command";
import { ArtistsAndLabels } from "./ArtistsAndLabels";
import { Releases } from "./Releases";
import { Tracks } from "./Tracks";
import { TagResult } from "../results/TagResult";

// Constants
import { MAX_HITS_ALL_TAB } from "@/constants/search";

// Types
import type {
  ReleaseHit,
  TagHit,
  TrackHit,
  UserHit,
} from "@catalogworks/search-utils/hits";
import { type SearchResult, SearchResultIndexUid } from "@/types/search";
import type { MultiSearchResult } from "meilisearch";

const { TAG } = SearchResultIndexUid;

type AllProps = {
  creatorResults: MultiSearchResult<UserHit> | null;
  releaseResults: MultiSearchResult<ReleaseHit> | null;
  trackResults: MultiSearchResult<TrackHit> | null;
  tagResults: MultiSearchResult<TagHit> | null;
  handleResultClick: (
    result: SearchResult,
    indexName: SearchResultIndexUid,
  ) => void;
};

const sliceResults = <T,>(results: MultiSearchResult<T> | null) =>
  results
    ? { ...results, hits: results.hits.slice(0, MAX_HITS_ALL_TAB) }
    : null;

export const All = ({
  creatorResults,
  releaseResults,
  trackResults,
  tagResults,
  handleResultClick,
}: AllProps) => (
  <>
    <ArtistsAndLabels
      creatorResults={sliceResults(creatorResults)}
      handleResultClick={handleResultClick}
      showHeading
    />
    <Releases
      releaseResults={sliceResults(releaseResults)}
      handleResultClick={handleResultClick}
      showHeading
    />
    <Tracks
      trackResults={sliceResults(trackResults)}
      handleResultClick={handleResultClick}
      showHeading
    />
    {!!tagResults?.hits.length && (
      <CommandGroup heading="TAGS" className="px-0">
        <div className="flex w-full gap-1">
          {tagResults.hits.slice(0, 3).map((hit, i) => (
            <div
              key={hit.id}
              // truncate the last result if needed
              className={i === 2 ? "min-w-0 flex-shrink" : "flex-shrink-0"}
            >
              <TagResult
                hit={hit}
                onSelect={() => handleResultClick(hit, TAG)}
              />
            </div>
          ))}
        </div>
      </CommandGroup>
    )}
  </>
);
