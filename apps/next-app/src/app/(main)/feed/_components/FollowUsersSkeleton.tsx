import { Skeleton } from "@/components/ui/Skeleton";

export const FollowUsersSkeleton = () => {
  const items = Array.from({ length: 24 }, (_, i) => `skeleton-${i}`);

  return (
    <>
      {items.map((id) => (
        <div key={id} className="w-full">
          <div className="w-full rounded-4xl bg-card p-3">
            <div className="flex flex-col items-center gap-3 p-4">
              <Skeleton className="aspect-square w-[250px] max-w-full rounded-full" />
              <div className="flex flex-col items-center gap-1">
                <Skeleton className="h-6 w-25 rounded-lg" />
                <Skeleton className="h-5 w-25 rounded-lg" />
              </div>
              <Skeleton className="h-9 w-full rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </>
  );
};
