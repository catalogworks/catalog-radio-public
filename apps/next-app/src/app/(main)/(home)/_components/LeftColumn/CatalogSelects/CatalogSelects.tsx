"use client";

// Components
import { Heading, textVariants } from "@/components/ui/Typography";
import { CustomError } from "@/components/CustomError";
import { SelectedRecord } from "@/app/admin/dashboard/catalog-selects/SelectedRecord";
import { ChevronButton } from "@/components/Buttons/ChevronButton";
import { SelectedRecordSkeleton } from "./SelectedRecordSkeleton";

// Utils
import { getCatalogSelectsQueryOptions } from "@/utils/queries/catalogselects";
import { createQueue } from "@/utils/musicPlayer";

// Hooks
import useEmblaCarousel from "embla-carousel-react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

// Constants
import { HOME_PAGE } from "@/constants/mixpanel";

// Types
import type { QueueableItem } from "@/types/selectors";

export const CatalogSelects = () => {
  const {
    data: selectedRecords,
    isLoading,
    isError,
  } = useQuery(getCatalogSelectsQueryOptions);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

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

  const queue = createQueue(
    (selectedRecords?.map(
      ({ track, release }) => track || release,
    ) as QueueableItem[]) || [],
  );

  return (
    <section data-nosnippet className="flex flex-col gap-4 max-sm:px-4">
      <div className="flex items-center justify-between">
        <Heading
          variant="h5"
          as="h2"
          className={textVariants({ variant: "smallHeading" })}
        >
          Catalog selects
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
        <CustomError error="We're having trouble fetching Catalog selects" />
      ) : (
        <div className="relative">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex gap-4 lg:gap-6">
              {isLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div
                      className="min-w-0 flex-[0_0_calc(50%-8px)] sm:flex-[0_0_calc(100%/3.75)]"
                      // biome-ignore lint/suspicious/noArrayIndexKey: fine here
                      key={`selects-skeleton-${i}`}
                    >
                      <SelectedRecordSkeleton />
                    </div>
                  ))
                : selectedRecords?.map((record) => (
                    <div
                      className="min-w-0 flex-[0_0_calc(50%-8px)] sm:flex-[0_0_calc((100%-72px)/4.25)]"
                      key={record.id}
                    >
                      <SelectedRecord
                        record={record}
                        queue={queue}
                        page={HOME_PAGE}
                      />
                    </div>
                  ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
