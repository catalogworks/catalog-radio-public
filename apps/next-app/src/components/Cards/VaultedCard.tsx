// Components
import { Skeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Typography";
import { CardIcon } from "./CardIcon";
import { cn } from "@/utils/tailwind";

// Types
import type { PayPalVaultResponse } from "@/types/paypal";

const CardSkeleton = () => (
  <Skeleton className="mx-1 my-auto h-4 w-6 rounded-sm" />
);

const Dot = () => (
  <div className="h-1 w-1 rounded-full bg-[var(--palette-foreground)]" />
);
const Dots = () => (
  <div className="my-auto flex gap-1">
    <Dot />
    <Dot />
    <Dot />
    <Dot />
  </div>
);
interface VaultedCardProps {
  card: PayPalVaultResponse | undefined;
  children?: React.ReactNode;
  className?: string;
}

export const VaultedCard = ({
  children,
  card,
  className,
}: VaultedCardProps) => (
  <div
    className={cn(
      "flex rounded-lg px-2 my-auto gap-2 h-12 border-[var(--palette-border)] border",
      className,
    )}
  >
    {card ? (
      <>
        <CardIcon brand={card?.payment_source.card.brand} />
        <Dots />
        <Text className="my-auto flex-1">
          {card?.payment_source.card.last_digits}
        </Text>
      </>
    ) : (
      <>
        <CardSkeleton />
        <Dots />
        <Skeleton className="my-auto h-4 w-12" />
        <div className="flex-1" />
      </>
    )}
    {children}
  </div>
);
