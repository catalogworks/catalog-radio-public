// Components
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { Share } from "@/components/icons/misc/Share";

export const BuyShareButtonsSkeleton = () => (
  <div className="flex gap-3">
    <Button variant="secondary" className="h-11" disabled>
      Buy for&nbsp;&nbsp;
      <Skeleton className="h-5 w-9" />
    </Button>
    <Button variant="icon" disabled>
      <Share color="var(--palette-secondary-foreground)" />
    </Button>
  </div>
);
