"use client";

// Components
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarousel,
} from "@/components/ui/Carousel";
import { Heading, Text } from "@/components/ui/Typography";
import { Skeleton } from "@/components/ui/Skeleton";
import { ChevronButton } from "@/components/Buttons/ChevronButton";
import { CustomError } from "@/components/CustomError";
import { Story } from "./Story";

// Hooks
import { useQuery } from "@tanstack/react-query";

// Utils
import { cn } from "@/utils/tailwind";
import { getFeaturedStoriesQueryOptions } from "@/utils/queries/featuredStories";

// Types
import type { FeaturedItem } from "@/types/selectors";

type LinerNotesInnerProps = {
  stories: FeaturedItem[];
  isLoading: boolean;
};

const LinerNotesInner = ({ stories, isLoading }: LinerNotesInnerProps) => {
  const { scrollPrev, scrollNext, canScrollPrev, canScrollNext } =
    useCarousel();

  return (
    <div className="relative">
      <div className="relative overflow-hidden">
        <CarouselContent>
          {isLoading || !stories?.length
            ? Array.from({ length: 3 }).map((_, i) => (
                <CarouselItem
                  // biome-ignore lint/suspicious/noArrayIndexKey: fine here
                  key={`liner-notes-skeleton-${i}`}
                  className="basis-4/5 sm:basis-2/3 md:basis-1/3"
                >
                  <Skeleton className="h-[480px] w-full rounded-xl" />
                </CarouselItem>
              ))
            : sortStoriesByTitle(stories)
                .slice(0, 20)
                .map((story, index, array) => (
                  <CarouselItem
                    key={story.id}
                    className={cn(
                      "basis-4/5 sm:basis-2/3 md:basis-1/3",
                      index === array.length - 1 ? "pr-3 sm:pr-0" : "",
                    )}
                  >
                    <div className="w-full">
                      <Story story={story} />
                    </div>
                  </CarouselItem>
                ))}
        </CarouselContent>
      </div>

      {/* Centered navigation arrows below carousel */}
      <div className="mt-6 flex items-center justify-center gap-3 text-foreground">
        <ChevronButton
          direction="left"
          onClick={scrollPrev}
          disabled={!canScrollPrev}
          className="!h-11 !max-h-11 !w-11 !max-w-11 !p-2"
        />
        <ChevronButton
          direction="right"
          onClick={scrollNext}
          disabled={!canScrollNext}
          className="!h-11 !max-h-11 !w-11 !max-w-11 !p-2"
        />
      </div>
    </div>
  );
};

/**
 * Sorts stories based on a hard-coded ordered list of titles.
 * Stories not in the list are placed after the sorted ones.
 */
const sortStoriesByTitle = (stories: FeaturedItem[]): FeaturedItem[] => {
  // Hard-coded ordered list of titles
  const titleOrder = [
    "Teenage Engineering's Building Like a Band",
    "For Future Reference: Emi Takahashi & Nik Arthur",
    "(j)ula Wants to Kill the Shuffle Button",
    "Heno. & Mad Keys Are Talking Through It",
    "Act Local, Broadcast Global: Seoul Community Radio",
  ];

  // Create a map of title to its priority index
  const titlePriorityMap = new Map<string, number>();
  titleOrder.forEach((title, i) => titlePriorityMap.set(title, i));

  // Sort stories: prioritized titles first, then others
  return stories.sort((a, b) => {
    const aPriority = a.title ? titlePriorityMap.get(a.title) : undefined;
    const bPriority = b.title ? titlePriorityMap.get(b.title) : undefined;

    // If both have priorities, sort by priority
    if (aPriority !== undefined && bPriority !== undefined) {
      return aPriority - bPriority;
    }

    // If only a has priority, a comes first
    if (aPriority !== undefined && bPriority === undefined) {
      return -1;
    }

    // If only b has priority, b comes first
    if (aPriority === undefined && bPriority !== undefined) {
      return 1;
    }

    // If neither has priority, maintain original order
    return 0;
  });
};

export const LinerNotes = () => {
  const {
    data: stories,
    isLoading,
    isError,
  } = useQuery(getFeaturedStoriesQueryOptions);

  return (
    <section className="w-full pl-4 sm:px-10">
      <Heading
        as="h2"
        variant="h5"
        className="mb-1 text-center font-medium text-foreground-dim"
      >
        Liner Notes
      </Heading>
      <Text className="mb-3 text-center font-[400] text-foreground-dim">
        (Yes, we&apos;re still music blogging)
      </Text>
      {isError ? (
        <CustomError error="We're having trouble fetching featured stories" />
      ) : (
        <Carousel
          className="mx-auto min-w-0 flex-1 overflow-hidden"
          opts={{
            align: "start",
            slidesToScroll: 1,
            dragFree: false,
            containScroll: "trimSnaps",
          }}
        >
          <LinerNotesInner stories={stories || []} isLoading={isLoading} />
        </Carousel>
      )}
    </section>
  );
};
