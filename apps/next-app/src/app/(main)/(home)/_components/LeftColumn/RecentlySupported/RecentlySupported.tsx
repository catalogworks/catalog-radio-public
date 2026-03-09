"use client";

// Components
import { Heading, textVariants } from "@/components/ui/Typography";
import { CustomError } from "@/components/CustomError";
import { SupportedRecordSkeleton } from "./SupportedRecordSkeleton";
import { SupportedRecord } from "./SupportedRecord";
import { AnimatePresence } from "motion/react";

// Hooks
import { useQuery } from "@tanstack/react-query";

// Utils
import { getRecentlySupportedRecords } from "@/utils/api/homepage";
import { processQueueableItem } from "@/utils/musicPlayer";
import { cn } from "@/utils/tailwind";

// Types
import type { PlayableTrack } from "@/types/selectors";

const createQueueForRecentlySupported = (
  purchases:
    | Awaited<ReturnType<typeof getRecentlySupportedRecords>>
    | undefined,
) => {
  if (!purchases) return [];
  const queue: PlayableTrack[] = [];
  for (const purchase of purchases) {
    queue.push(
      ...processQueueableItem(
        purchase.track || purchase.release,
        purchase.recipient_user?.referral_code,
      ),
    );
  }
  return queue;
};

export const RecentlySupported = () => {
  const {
    data: purchases,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["recently-supported"],
    queryFn: () => getRecentlySupportedRecords(),
    refetchInterval: 30000, // 30s
  });

  const queue = createQueueForRecentlySupported(purchases);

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
        Recently supported
      </Heading>
      {isError ? (
        <CustomError
          error="We're having trouble fetching recently supported records"
          className="max-sm:px-3"
        />
      ) : (
        <div className="flex gap-4 overflow-x-auto max-sm:px-4 sm:grid sm:grid-cols-5 lg:gap-6 min-[1450px]:grid-cols-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <SupportedRecordSkeleton
                // biome-ignore lint/suspicious/noArrayIndexKey: fine here
                key={`recently-supported-record-skeleton-${i}`}
                className={cn(
                  // Base (mobile): show all 6 items for horizontal scroll
                  // At SM (650px): hide 6th item
                  // At 1450px and above: show 6th item again
                  i === 5 && "sm:hidden min-[1450px]:flex",
                )}
              />
            ))
          ) : (
            <AnimatePresence initial={false}>
              {purchases?.map((purchase, i) => (
                <SupportedRecord
                  key={purchase.id}
                  purchase={purchase}
                  queue={queue}
                  index={i}
                />
              ))}
            </AnimatePresence>
          )}
        </div>
      )}
    </section>
  );
};
