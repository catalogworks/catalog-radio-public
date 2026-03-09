"use client";

// Components
import { Heading, textVariants } from "@/components/ui/Typography";
import { CreatorCardSkeleton } from "@/components/Creator/CreatorCardSkeleton";
import { CreatorCard } from "@/components/Creator/CreatorCard";
import { CustomError } from "@/components/CustomError";

// Hooks
import { Suspense, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/store/UserContext";
import { cn } from "@/utils/tailwind";

// Utils
import { getRecentlyReleasedCreatorsQueryOptions } from "@/utils/queries/homepage";
import { getUserSubscriptionsByIds } from "@/utils/api/users";

// Types
import type { Address } from "viem";

const Loading = () => (
  <>
    <CreatorCardSkeleton />
    <CreatorCardSkeleton />
    <CreatorCardSkeleton />
    <CreatorCardSkeleton />
    <CreatorCardSkeleton />
    {/* Match the same visibility logic as CreatorCard */}
    <CreatorCardSkeleton className="sm:hidden min-[1450px]:block" />
  </>
);

const Content = ({ userId }: { userId?: Address }) => {
  const {
    data: creators,
    isLoading,
    error,
  } = useQuery(getRecentlyReleasedCreatorsQueryOptions(userId));

  const [creatorSubscriptions, setCreatorSubscriptions] = useState<
    Set<Address> | null | undefined
  >();

  useEffect(() => {
    if (creators && userId) {
      getUserSubscriptionsByIds(
        userId,
        creators.map((x) => x.id as Address),
      ).then((u) => setCreatorSubscriptions(u?.subscribers));
    }
  }, [creators, userId]);

  if (isLoading) return <Loading />;

  if (error)
    return (
      <CustomError error="We're having trouble fetching creators right now" />
    );

  if (!creators || !creators.length)
    return <CustomError error="No recently released creators found" />;

  return (
    <>
      {creators.map((creator, index) => (
        <CreatorCard
          isSubscribed={creatorSubscriptions?.has(creator.id) ?? false}
          key={creator.id}
          creator={creator}
          userId={userId}
          className={cn(
            // Base (mobile): show all 6 items for horizontal scroll
            // At SM (650px): hide 6th item
            // At 1450px and above: show 6th item again
            index === 5 && "sm:hidden min-[1450px]:block",
          )}
        />
      ))}
    </>
  );
};

export const RecentlyReleased = () => {
  const { userId } = useUser();

  return (
    <section className="flex flex-col gap-4">
      <Heading
        variant="h5"
        as="h2"
        className={cn(
          textVariants({ variant: "smallHeading" }),
          "px-4 sm:px-0",
        )}
      >
        Recently released
      </Heading>
      <Suspense fallback={<Loading />}>
        <div className="flex gap-4 overflow-x-auto max-sm:px-4 sm:grid sm:grid-cols-5 lg:gap-6 min-[1450px]:grid-cols-6">
          <Content userId={userId ?? undefined} />
        </div>
      </Suspense>
    </section>
  );
};
