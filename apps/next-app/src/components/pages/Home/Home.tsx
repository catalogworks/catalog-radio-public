// Components
import { HydrationBoundary } from "@tanstack/react-query";
import { RecentlySupported } from "@/app/(main)/(home)/_components/LeftColumn/RecentlySupported/RecentlySupported";
import { WhatPeopleAreListeningTo } from "@/app/(main)/(home)/_components/LeftColumn/WhatPeopleAreListeningTo/WhatPeopleAreListeningTo";
import { RecentlyReleased } from "@/app/(main)/(home)/_components/LeftColumn/RecentlyReleased/RecentlyReleased";
import { CatalogSelects } from "@/app/(main)/(home)/_components/LeftColumn/CatalogSelects/CatalogSelects";
import { LinerNotes } from "@/app/(main)/(home)/_components/LeftColumn/LinerNotes/LinerNotes";
import { RecentlyPlayed } from "@/app/(main)/(home)/_components/RightColumn/RecentlyPlayed";
import { StickySidebar } from "@/app/(main)/(home)/_components/RightColumn/StickySidebar";
import { TagCarousel } from "@/app/(main)/(home)/_components/TagCarousel/TagCarousel";
import { Collection } from "@/app/(main)/(home)/_components/RightColumn/Collection";
import { JsonLd } from "@/components/JsonLd";

// Utils
import { getFeaturedStoriesQueryOptions } from "@/utils/queries/featuredStories";
import { getCatalogSelectsQueryOptions } from "@/utils/queries/catalogselects";
import { getAllTagsWithCountsQueryOptions } from "@/utils/queries/getAllTagsWithCounts";
import { getWhatPeopleAreListeningToQueryOptions } from "@/utils/queries/homepage";
import { getHomeJsonLd } from "@/utils/json-ld/home";
import { getQueryClient } from "@/utils/queryClient";
import { dehydrate } from "@tanstack/react-query";


const Home = async () => {
  const queryClient = getQueryClient();

  // prefetch carousel data and fetch tags
  await Promise.allSettled([
    queryClient.prefetchQuery(getCatalogSelectsQueryOptions),
    queryClient.prefetchQuery(getFeaturedStoriesQueryOptions),
    queryClient.prefetchQuery(getAllTagsWithCountsQueryOptions),
    queryClient.prefetchQuery(getWhatPeopleAreListeningToQueryOptions()),
  ]);

  return (
    <>
      <JsonLd data={getHomeJsonLd()} />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <TagCarousel />
      </HydrationBoundary>
      <div className="flex justify-between gap-10 py-6 lg:gap-12">
        <div className="flex min-w-0 flex-col gap-16 sm:gap-20">
          <HydrationBoundary state={dehydrate(queryClient)}>
            <CatalogSelects />
            <LinerNotes />
          </HydrationBoundary>
          <RecentlySupported />
          <RecentlyReleased />
          <HydrationBoundary state={dehydrate(queryClient)}>
            <WhatPeopleAreListeningTo />
          </HydrationBoundary>
        </div>
        <div className="hidden w-100 min-w-80 flex-shrink flex-col gap-16 md:flex lg:flex-shrink-0">
          <HydrationBoundary state={dehydrate(queryClient)}>
            <StickySidebar loading={false}>
              <Collection />
              <RecentlyPlayed />
            </StickySidebar>
          </HydrationBoundary>
        </div>
      </div>
    </>
  );
};

export default Home;
