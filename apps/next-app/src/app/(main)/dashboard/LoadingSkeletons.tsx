// Components
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/Tooltip";
import { Separator } from "@/components/ui/Separator";
import { Skeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";

// Utils
import { cn } from "@/utils/tailwind";

const NavigationSkeleton = () => (
  <div className="relative mt-8">
    <div className="flex gap-4">
      <Skeleton className="h-6 w-14" />
      <Skeleton className="h-6 w-14" />
    </div>
    <Separator className="mt-[14px] w-full" />
  </div>
);

const StatsItemSkeleton = ({
  title,
  caption,
  className,
}: { title: string; caption?: string; className?: string }) => (
  <div className={cn("flex flex-col gap-4", className)}>
    <Text className="whitespace-nowrap text-sm sm:text-base">{title}</Text>
    <Skeleton className="h-9 w-14" />
    {caption ? (
      <Text className="whitespace-nowrap text-sm text-muted-foreground sm:text-base">
        {caption}
      </Text>
    ) : (
      <Skeleton className="h-5 w-24" />
    )}
  </div>
);

const WithdrawButtonSkeleton = () => (
  <TooltipProvider>
    <div className="flex min-w-24 flex-grow flex-col items-end justify-between">
      <div />
      <Tooltip>
        <TooltipTrigger asChild>
          <div>
            <Button variant="outline" size="sm" disabled>
              Withdraw
            </Button>
          </div>
        </TooltipTrigger>
        <TooltipContent className="px-3 py-2">
          <div className="flex w-[245px] flex-col text-accent-foreground">
            <Text className="text-sm">
              Fetching your split balance, one moment...
            </Text>
          </div>
        </TooltipContent>
      </Tooltip>
    </div>
  </TooltipProvider>
);

export const AvailableBalanceSkeleton = () => (
  <div className="flex w-full flex-1 justify-between gap-6 rounded-2xl border border-border py-6 pl-9 pr-6 lg:w-auto">
    <StatsItemSkeleton title="Current balance" caption="USD" />
    <WithdrawButtonSkeleton />
  </div>
);

const ActivityStatsSkeleton = () => (
  <div className="mt-6 flex flex-col items-center justify-between gap-4 lg:flex-row">
    <div className="flex w-full items-start justify-start gap-6 rounded-2xl border border-border px-9 py-6 md:justify-start md:gap-12 lg:w-auto lg:justify-between">
      <StatsItemSkeleton title="Fans" className="w-[100px]" />
      <StatsItemSkeleton title="Purchases" className="min-w-[144px]" />
      <StatsItemSkeleton
        title="Total earnings"
        caption="USD"
        className="hidden min-w-[122px] sm:flex"
      />
    </div>
    <AvailableBalanceSkeleton />
  </div>
);

const ReleasesHeaderSkeleton = () => (
  <div className="flex h-15 items-center justify-between rounded-t-xl px-6">
    <Text className="text-sm xs:leading-1.4 sm:w-3/4">Items</Text>
    <div className="hidden w-1/4 sm:flex sm:justify-between sm:gap-3">
      <Text className="text-xs xs:text-sm xs:leading-1.4">Supporters</Text>
      <Text className="text-xs xs:text-sm xs:leading-1.4">Sales</Text>
      {/* Empty div to vertically align with ReleaseListItem */}
      <div className="hidden w-8 md:inline" />
    </div>
    <Text className="text-sm xs:leading-1.4 sm:hidden">Supporters / Sales</Text>
  </div>
);

const ReleaseListItemSkeleton = () => (
  <div className="flex items-center justify-between px-4 py-3 sm:px-6">
    <div className="flex w-3/4 items-center gap-3 xs:gap-4">
      <Skeleton className="h-8 w-8 sm:h-12 sm:w-12" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
    <div className="flex w-1/4 flex-col text-right sm:flex-row sm:justify-between sm:gap-3 sm:text-left">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-3 w-14" />
      <div className="hidden w-8 md:inline" />
    </div>
  </div>
);

const ReleasesListSkeleton = () => (
  <div className="mt-6 flex w-full flex-col rounded-xl border border-border">
    <ReleasesHeaderSkeleton />
    <Separator />
    {Array.from({ length: 5 }).map((_, index) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
      <ReleaseListItemSkeleton key={index} />
    ))}
  </div>
);

export const DashboardLoadingSkeleton = () => (
  <div>
    <NavigationSkeleton />
    <ActivityStatsSkeleton />
    <ReleasesListSkeleton />
  </div>
);
