"use client";

// Components
import { Heading, Text } from "@/components/ui/Typography";
import { Separator } from "@/components/ui/Separator";
import { ViewMoreButton } from "@/components/Buttons/ViewMoreButton";

// Utils
import { cn } from "@/utils/tailwind";

// Hooks
import { useViewMore } from "@/hooks/useViewMore";

export const Description = ({ description }: { description: string }) => {
  const { showViewMoreButton, viewingMore, toggleViewingMore } = useViewMore({
    text: description,
    maxChars: 300,
    maxLines: 6,
  });

  return (
    <section className="flex flex-col gap-2">
      <Heading variant="textEmphasis">Description</Heading>
      <Separator />
      <div className={cn("relative", !viewingMore && "line-clamp-6")}>
        <Text
          className={cn(
            "whitespace-pre-line max-w-125",
            !viewingMore && showViewMoreButton && "line-clamp-6",
          )}
        >
          {description}
        </Text>
        {!viewingMore && showViewMoreButton && (
          <div
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-10"
            style={{
              background:
                "linear-gradient(180deg, rgb(from var(--palette-background) r g b / 0) 0%, rgb(from var(--palette-background) r g b / 0.9) 80%, rgb(from var(--palette-background) r g b / 1) 100%)",
            }}
          />
        )}
      </div>
      {showViewMoreButton && (
        <ViewMoreButton viewingMore={viewingMore} onClick={toggleViewingMore} />
      )}
    </section>
  );
};
