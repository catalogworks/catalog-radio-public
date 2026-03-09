"use client";

// Components
import { Text } from "@/components/ui/Typography";
import { Check } from "@/components/icons/misc/Check";
import { Button } from "@/components/ui/Button";

// Hooks
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { useEffect, useRef } from "react";

// Utils
import { removeHttp } from "@/utils/links";
import { cn } from "@/utils/tailwind";
import { Copy } from "@/components/icons/misc/Copy";

type UrlCardProps = {
  url: string;
  hasCopyButton?: boolean;
  className?: string;
};

export const UrlCard = ({ url, hasCopyButton, className }: UrlCardProps) => {
  const truncatedUrl = removeHttp(url);
  const { status, copyText, setCopyStatus } = useCopyToClipboard();

  const handleCopyUrl = async () => await copyText(url);

  // Store and manage the timeout that resets the copy status
  const clearStatusTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  useEffect(() => {
    if (status === "success") {
      // Cancel any existing timeout before scheduling a new one
      if (clearStatusTimeoutRef.current) {
        clearTimeout(clearStatusTimeoutRef.current);
      }

      clearStatusTimeoutRef.current = setTimeout(() => {
        setCopyStatus({ status: "idle", copiedText: "" });
        clearStatusTimeoutRef.current = null;
      }, 2000);
    }

    // Cleanup on unmount or before next effect run
    return () => {
      if (clearStatusTimeoutRef.current) {
        clearTimeout(clearStatusTimeoutRef.current);
        clearStatusTimeoutRef.current = null;
      }
    };
  }, [status, setCopyStatus]);

  return (
    <div
      className={cn(
        "flex h-12 items-center rounded-lg bg-[var(--palette-secondary)] px-4",
        className,
      )}
    >
      <Text className="truncate font-medium">{truncatedUrl}</Text>
      {hasCopyButton && (
        <Button
          variant="iconGhost"
          onClick={handleCopyUrl}
          className={cn(
            "ml-6 flex min-h-6 min-w-6 hover:opacity-70 active:opacity-50",
            status === "success" && "hover:opacity-100 cursor-default",
          )}
          widthMode="fit"
        >
          {status === "success" ? (
            <Check title="Copied URL" color="var(--palette-success)" />
          ) : (
            <Copy
              title="Copy URL"
              color="var(--palette-secondary-foreground)"
            />
          )}
        </Button>
      )}
    </div>
  );
};
