"use client";

// Components
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarousel,
} from "@/components/ui/Carousel";
import { ChevronButton } from "@/components/Buttons/ChevronButton";
import { CustomError } from "@/components/CustomError";
import { Tag } from "./Tag";

// Hooks
import { useQuery } from "@tanstack/react-query";

// Utils
import { getAllTagsWithCountsQueryOptions } from "@/utils/queries/getAllTagsWithCounts";
import { cn } from "@/utils/tailwind";

// Types
import type { getAllTagsWithCount } from "@/utils/tags";

type TagCarouselInnerProps = {
  tags: Awaited<ReturnType<typeof getAllTagsWithCount>>;
};

const TagCarouselInner = ({ tags }: TagCarouselInnerProps) => {
  const { scrollPrev, scrollNext, canScrollPrev, canScrollNext } =
    useCarousel();

  return (
    <div className="flex items-center gap-2">
      <div
        className={cn(
          "max-sm:hidden transition-opacity duration-300 absolute left-0 z-40 bg-background py-1 pr-2 flex items-center",
          canScrollPrev ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      >
        <ChevronButton direction="left" onClick={scrollPrev} />
      </div>
      <CarouselContent className="max-sm:px-6 sm:-ml-2">
        {tags?.map((tag) => (
          <CarouselItem key={tag.id} className="basis-auto pl-2">
            <Tag tag={tag} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <ChevronButton
        direction="right"
        onClick={scrollNext}
        className={cn(
          "max-sm:hidden transition-opacity duration-300",
          canScrollNext ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      />
    </div>
  );
};

export const TagCarousel = () => {
  const { data: tags, isError } = useQuery(getAllTagsWithCountsQueryOptions);

  return (
    <section data-nosnippet className="flex items-center gap-3 pb-4">
      {isError ? (
        <CustomError error="We're having trouble loading release tags" />
      ) : (
        <Carousel
          className="min-w-0 flex-1 overflow-hidden"
          opts={{
            align: "start",
            slidesToScroll: 3,
            dragFree: true,
          }}
        >
          <TagCarouselInner tags={tags} />
        </Carousel>
      )}
    </section>
  );
};
