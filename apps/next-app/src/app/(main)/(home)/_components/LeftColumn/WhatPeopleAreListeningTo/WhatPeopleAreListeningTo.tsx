"use client";

// Components
import { Heading, textVariants } from "@/components/ui/Typography";
import { CustomError } from "@/components/CustomError";
import { ListeningRecordSkeleton } from "./ListeningRecordSkeleton";
import { ListeningRecord } from "./ListeningRecord";
import { AnimatePresence } from "motion/react";

// Hooks
import { useQuery } from "@tanstack/react-query";

// Utils
import { getWhatPeopleAreListeningToQueryOptions } from "@/utils/queries/homepage";
import { createQueue } from "@/utils/musicPlayer";
import { cn } from "@/utils/tailwind";

// Types
import type { QueueableItem } from "@/types/selectors";

export const WhatPeopleAreListeningTo = () => {
  const {
    data: listeningRecords,
    isLoading,
    isError,
  } = useQuery({
    ...getWhatPeopleAreListeningToQueryOptions(),
    refetchInterval: 15000, // 15s
  });

  const queue = createQueue(
    (listeningRecords?.map(
      ({ track, release }) => track || release,
    ) as QueueableItem[]) || [],
  );

  return (
    <section className="flex flex-col gap-4">
      <Heading
        variant="h5"
        as="h2"
        className={cn(
          textVariants({ variant: "smallHeading" }),
          "px-4 sm:px-0", // enables scrolling content past the screen edges
        )}
      >
        What people are listening to
      </Heading>
      {isError ? (
        <CustomError
          error="We're having trouble fetching what people are listening to"
          className="max-sm:px-3"
        />
      ) : (
        <div className="flex gap-4 overflow-x-auto max-sm:px-4 sm:grid sm:grid-cols-5 lg:gap-6 min-[1450px]:grid-cols-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <ListeningRecordSkeleton
                // biome-ignore lint/suspicious/noArrayIndexKey: fine here
                key={`listening-record-skeleton-${i}`}
                className={i == 5 ? "sm:hidden min-[1450px]:flex" : undefined}
              />
            ))
          ) : (
            <AnimatePresence initial={false}>
              {listeningRecords?.map((listening, index) => (
                <ListeningRecord
                  key={listening.id}
                  listening={listening}
                  queue={queue}
                  index={index}
                />
              ))}
            </AnimatePresence>
          )}
        </div>
      )}
    </section>
  );
};
