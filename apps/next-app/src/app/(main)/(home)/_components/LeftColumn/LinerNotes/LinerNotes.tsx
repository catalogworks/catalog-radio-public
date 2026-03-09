"use client";

// Components
import { Heading, textVariants } from "@/components/ui/Typography";
import { CustomError } from "@/components/CustomError";
import { ChevronButton } from "@/components/Buttons/ChevronButton";
import { StorySkeleton } from "./StorySkeleton";
import { Story } from "./Story";

// Hooks
import useEmblaCarousel from "embla-carousel-react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

// Utils
import { getFeaturedStoriesQueryOptions } from "@/utils/queries/featuredStories";

// Types
import type { FeaturedStory as FeaturedStoryType } from "@/types/selectors";

export const LinerNotes = () => {
  const {
    data: stories,
    isLoading,
    isError,
  } = useQuery(getFeaturedStoriesQueryOptions);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  // update chevron button disabled states on scroll
  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setCanScrollPrev(emblaApi.canScrollPrev());
      setCanScrollNext(emblaApi.canScrollNext());
    };

    emblaApi.on("select", onSelect);
    onSelect();

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const handlePrevClick = () => emblaApi?.scrollPrev();
  const handleNextClick = () => emblaApi?.scrollNext();

  return (
    <section data-nosnippet className="flex flex-col gap-4 max-sm:px-4">
      <div className="flex items-center justify-between">
        <Heading
          variant="h5"
          as="h2"
          className={textVariants({ variant: "smallHeading" })}
        >
          Liner Notes
        </Heading>
        <div className="flex items-center gap-2">
          <ChevronButton
            direction="left"
            disabled={isLoading || isError || !canScrollPrev}
            onClick={handlePrevClick}
          />
          <ChevronButton
            direction="right"
            disabled={isLoading || isError || !canScrollNext}
            onClick={handleNextClick}
          />
        </div>
      </div>
      {isError ? (
        <CustomError error="We're having trouble fetching featured stories" />
      ) : (
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-4 lg:gap-6">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: fine here
                  <StorySkeleton key={`liner-notes-skeleton-${i}`} />
                ))
              : stories?.map((story) => (
                  <Story
                    key={story.id}
                    story={story as FeaturedStoryType}
                    imagePosition={story.image_position}
                  />
                ))}
          </div>
        </div>
      )}
    </section>
  );
};
