"use client";

// Components
import { Heading, Text, textVariants } from "@/components/ui/Typography";
import { CreateAccountButton } from "./CreateAccountButton";
import { CollectionContainer } from "./CollectionContainer";
import { CollectionSkeleton } from "./CollectionSkeleton";
import { CustomError } from "@/components/CustomError";
import { Record } from "./Record";
import Link from "next/link";

// Utils
import { getUserHomepageCollection } from "@/utils/api/homepage";
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { queryOptions } from "@tanstack/react-query";
import { createQueue } from "@/utils/musicPlayer";
import { cn } from "@/utils/tailwind";

// Hooks
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/store/UserContext";

// Constants
import { buttonVariants } from "@/components/ui/Button";

// Types
import type { Address } from "viem";
import type { ISession } from "@/utils/api/session";

const collectionQueryOptions = (session: ISession | null, userId?: Address) =>
  queryOptions({
    queryKey: ["get-user-homepage-collection", userId],
    queryFn: async () => getUserHomepageCollection(userId),
    enabled: !!session && !!userId,
    refetchOnWindowFocus: true,
    staleTime: 60000, // 1 minute
    refetchInterval: 30000, // 30s
  });

export const Collection = () => {
  const { userId, session } = useUser();

  const {
    data: collection = [],
    isLoading,
    isError,
  } = useQuery(collectionQueryOptions(session, userId as Address));

  const queue = createQueue(
    collection
      .map((item) => item.track || item.release)
      .filter((item) => !!item),
  );

  if (isError) {
    return (
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Heading
            variant="h5"
            as="h3"
            className={textVariants({ variant: "smallHeading" })}
          >
            Collection
          </Heading>
        </div>
        <div className="flex h-[150px] w-100 flex-col items-center justify-center rounded-lg border border-border">
          <CustomError
            error="We're having trouble loading your collection"
            className="w-fit"
          />
        </div>
      </section>
    );
  }

  if (isLoading && session) return <CollectionSkeleton />;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Heading
          variant="h5"
          as="h3"
          className={textVariants({ variant: "smallHeading" })}
        >
          Collection
        </Heading>
        {!!collection.length && (
          <Link
            href={`/${session?.handle}?tab=collection`}
            className={cn(
              buttonVariants({ variant: "text" }),
              textVariants({ variant: "textSmallCaps" }),
              "w-fit",
            )}
          >
            View all
          </Link>
        )}
      </div>
      <CollectionContainer
        className={cn(
          !collection.length && "items-center justify-center h-[150px]",
        )}
      >
        {collection.length ? (
          collection.map((record, index) => {
            // @ts-ignore // TODO — fix types
            const { id } = flattenPlayableRecord(record);
            const uniqueKey = `${index}-${id}`; // temp unique key to handle duplicate records
            return (
              <Record
                key={uniqueKey}
                // @ts-ignore // TODO — support legacy tracks
                record={record}
                queue={queue}
                showVinylEffect
              />
            );
          })
        ) : (
          <>
            <Text variant="caption">Nothing here yet?</Text>
            {session?.address ? (
              <Link
                href="/home"
                className={cn(
                  buttonVariants({ variant: "text" }),
                  "underline text-muted-foreground hover:text-foreground",
                )}
              >
                Discover something new
              </Link>
            ) : (
              <span>
                <CreateAccountButton />
                <Text variant="caption">&nbsp;to start collecting music</Text>
              </span>
            )}
          </>
        )}
      </CollectionContainer>
    </section>
  );
};
