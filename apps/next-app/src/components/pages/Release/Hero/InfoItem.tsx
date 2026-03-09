"use client";

// Components
import { Text } from "@/components/ui/Typography";
import Link from "next/link";

// Hooks
import { useRouter } from "next/navigation";

// Utils
import { formatDate } from "date-fns";
import { cn } from "@/utils/tailwind";

type InfoItemProps = {
  label: string;
  value: string;
  href?: string;
  isMobile?: boolean;
  isPreviewRoute?: boolean;
  className?: string;
  valueClassName?: string;
};

export const InfoItem = ({
  label,
  value,
  href,
  isMobile = false,
  isPreviewRoute = false,
  className,
  valueClassName,
}: InfoItemProps) => {
  const router = useRouter();

  const handleClick = () => {
    if (isPreviewRoute) router.back();
  };

  const formattedValue =
    label === "Release date" ? formatDate(value, "MMM d, yyyy") : value;

  return (
    <div className={cn(isMobile && "flex flex-col", className)}>
      {/* intentional override of the <Typography> palette colors */}
      <Text
        variant="caption"
        className="text-[var(--palette-muted-foreground)] sm:text-muted-foreground"
      >
        {label}
      </Text>
      <Text
        variant={isMobile ? "caption" : null}
        className={cn(
          // intentional override of the <Typography> palette colors
          "text-primary",
          !isMobile && "font-medium",
          valueClassName,
        )}
      >
        {href && !isPreviewRoute ? (
          <Link href={href} className="underline hover:opacity-50">
            {formattedValue}
          </Link>
        ) : isPreviewRoute ? (
          <button
            type="button"
            onClick={handleClick}
            className="cursor-pointer underline hover:opacity-50"
          >
            {formattedValue}
          </button>
        ) : (
          formattedValue
        )}
      </Text>
    </div>
  );
};
