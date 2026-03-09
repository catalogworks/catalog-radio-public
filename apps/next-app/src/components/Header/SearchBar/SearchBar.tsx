// Components
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Command, CommandList } from "@/components/ui/Command";
import { CommandLoading } from "cmdk";
import { SearchInput } from "./SearchInput";
import { NoResults } from "./results/NoResults";
import { ArtistsAndLabels } from "./tabs/ArtistsAndLabels";
import { Releases } from "./tabs/Releases";
import { Tracks } from "./tabs/Tracks";
import { Profiles } from "./tabs/Profiles";
import { All } from "./tabs/All";

// Hooks
import { useIsMobileDevice } from "@/hooks/useIsMobileDevice";
import { useState, useEffect, useRef } from "react";
import { usePageName } from "@/hooks/usePageName";
import { useRouter } from "next/navigation";

// Utils
import {
  createQuery,
  getResultPath,
  getResultsByType,
  meilisearchClient,
} from "@/utils/search";
import { captureException, setContext } from "@sentry/nextjs";
import { trackClientEvent } from "@/utils/events/client";
import { cn } from "@/utils/tailwind";

// Constants
import { ABOUT_PAGE, LINK_CLICKED, SEARCH_BAR } from "@/constants/mixpanel";

// Types
import type {
  MultiSearchResponse,
  ReleaseHit,
  TagHit,
  TrackHit,
  UserHit,
} from "@catalogworks/search-utils/hits";
import {
  type SearchResult,
  SearchResultIndexUid,
  SearchTabs,
} from "@/types/search";

const { ALL, CREATORS, RELEASES, TRACKS, PROFILES } = SearchTabs;
const { USER, RELEASE, TRACK, TAG } = SearchResultIndexUid;

export const SearchBar = () => {
  const [inputText, setInputText] = useState("");
  const [results, setResults] = useState<MultiSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isMobile = useIsMobileDevice();
  const isAboutPage = usePageName() === ABOUT_PAGE;

  // listen for keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        // ⌘ + k focuses the input
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === "Escape") {
        // esc clears the input
        e.preventDefault();
        setInputText("");
        inputRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const fetchResults = async () => {
      setError(false);

      if (!inputText) return setResults(null);

      setLoading(true);

      try {
        // Define indices to search
        const searchRequest = {
          queries: [
            // creators/listeners must be the first two queries in this order for getResultsByType() to work
            createQuery(USER, inputText), // creators
            createQuery(USER, inputText, true), // listeners
            createQuery(RELEASE, inputText),
            createQuery(TRACK, inputText),
            createQuery(TAG, inputText),
          ],
        };

        const fetchedResults =
          await meilisearchClient.multiSearch(searchRequest);
        setResults(fetchedResults as MultiSearchResponse);
      } catch (error) {
        setContext("search text", { inputText });
        captureException(error);
        console.error("Error fetching search results", error);
        setError(true);
        setResults(null);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchResults, 300);
    return () => clearTimeout(timeoutId);
  }, [inputText]);

  // parse results by type
  const creatorResults = getResultsByType<UserHit>(results, USER);
  const listenerResults = getResultsByType<UserHit>(results, USER, "listener");
  const releaseResults = getResultsByType<ReleaseHit>(results, RELEASE);
  const trackResults = getResultsByType<TrackHit>(results, TRACK);
  const tagResults = getResultsByType<TagHit>(results, TAG);

  // returns true if the given tab has no results
  const getIsTabDisabled = (tab: SearchTabs) => {
    switch (tab) {
      case ALL:
        return false;
      case CREATORS:
        return !creatorResults?.hits.length;
      case RELEASES:
        return !releaseResults?.hits.length;
      case TRACKS:
        return !trackResults?.hits.length;
      case PROFILES:
        return !listenerResults?.hits.length;
      default:
        return false;
    }
  };

  const page = usePageName();
  const router = useRouter();

  // Handle result selection
  const handleResultClick = (
    result: SearchResult,
    indexName: SearchResultIndexUid,
  ) => {
    const path = getResultPath(result, indexName);
    router.push(path);
    setInputText("");
    inputRef.current?.blur();
    trackClientEvent(LINK_CLICKED, {
      searchResult: result,
      searchResultType: indexName,
      location: SEARCH_BAR,
      page,
    });
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (
      e.relatedTarget?.closest('[role="tab"]') ||
      e.relatedTarget?.closest('[role="tabpanel"]')
    ) {
      return; // don't clear input if clicking on a tab trigger
    }
    setTimeout(() => setIsFocused(false), isMobile ? 100 : 0); // prevent input from blurring immediately on mobile (workaround to enable result taps)
    setTimeout(() => setInputText(""), 100); // clear input when clicking outside (timeout is workaround to enable result clicks)
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleClear = () => {
    setInputText("");
    setIsFocused(false);
    setTimeout(() => inputRef.current?.blur(), 100); // ensure X button blurs on mobile devices
  };

  return (
    <div
      className={cn(
        "relative",
        isFocused &&
          "max-sm:fixed max-sm:inset-0 z-50 max-sm:overscroll-none max-sm:overflow-y-hidden",
      )}
    >
      <Command
        shouldFilter={false}
        loop
        className="overflow-y-hidden max-sm:h-full sm:w-[474px] sm:max-w-128"
      >
        <SearchInput
          inputRef={inputRef}
          inputText={inputText}
          isFocused={isFocused}
          isAboutPage={isAboutPage}
          setInputText={setInputText}
          handleBlur={handleBlur}
          handleFocus={handleFocus}
          handleClear={handleClear}
        />
        {!!inputText && (
          <div
            className={cn(
              "absolute left-0 right-0 top-full",
              "sm:w-[474px] sm:max-w-128", // desktop styles
              isFocused &&
                "max-sm:fixed max-sm:inset-x-0 max-sm:top-[65px] max-sm:bottom-0 max-sm:overscroll-none max-sm:overflow-hidden", // mobile focused styles
            )}
          >
            <CommandList
              className={cn(
                "border p-4 shadow-lg w-full",
                "sm:rounded-lg sm:max-h-[89dvh] sm:mt-2", // desktop styles
                isAboutPage && "!bg-[#181818]",
                isFocused &&
                  "h-full max-sm:max-h-[80vh] sm:max-h-[calc(100dvh-65px)] overflow-y-auto border-0 rounded-none sm:absolute sm:border sm:h-auto max-sm:overscroll-none",
              )}
            >
              <Tabs
                defaultValue={ALL}
                className="scrollbar-none h-full overflow-x-hidden bg-none"
              >
                <TabsList
                  variant="badge"
                  className="scrollbar-none sticky top-0 z-10 overflow-x-auto whitespace-nowrap bg-transparent px-0"
                >
                  {Object.values(SearchTabs).map((tab) => (
                    <TabsTrigger
                      key={tab}
                      value={tab}
                      disabled={getIsTabDisabled(tab)}
                      variant="badge"
                    >
                      {tab}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <div className="relative w-full overflow-x-hidden">
                  <TabsContent value={ALL}>
                    <All
                      creatorResults={creatorResults}
                      releaseResults={releaseResults}
                      trackResults={trackResults}
                      tagResults={tagResults}
                      handleResultClick={handleResultClick}
                    />
                  </TabsContent>
                  <TabsContent value={CREATORS}>
                    <ArtistsAndLabels
                      creatorResults={creatorResults}
                      handleResultClick={handleResultClick}
                    />
                  </TabsContent>
                  <TabsContent value={RELEASES}>
                    <Releases
                      releaseResults={releaseResults}
                      handleResultClick={handleResultClick}
                    />
                  </TabsContent>
                  <TabsContent value={TRACKS}>
                    <Tracks
                      trackResults={trackResults}
                      handleResultClick={handleResultClick}
                    />
                  </TabsContent>
                  <TabsContent value={PROFILES}>
                    <Profiles
                      listenerResults={listenerResults}
                      handleResultClick={handleResultClick}
                    />
                  </TabsContent>
                </div>

                {/* loading/empty/error states */}
                {loading ? (
                  <CommandLoading className="flex w-full items-center justify-center py-3">
                    Searching...
                  </CommandLoading>
                ) : (
                  <NoResults error={error} />
                )}

                {/* Mobile-only spacer to ensure all content is scrollable past keyboard */}
                <div className="h-64 sm:hidden" />
              </Tabs>
            </CommandList>
          </div>
        )}
      </Command>
    </div>
  );
};
