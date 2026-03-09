"use client";

// Components
import { Text } from "@/components/ui/Typography";
import { ViewMoreButton } from "@/components/Buttons/ViewMoreButton";

// Utils
import { cn } from "@/utils/tailwind";

// Hooks
import { useViewMore } from "@/hooks/useViewMore";

type BioProps = { bio: string };

export const Bio = ({ bio }: BioProps) => {
  const { showViewMoreButton, viewingMore, toggleViewingMore } = useViewMore({
    text: bio,
    maxChars: 148,
  });

  return (
    <div>
      <Text
        className={cn(
          "whitespace-pre-line text-pretty max-w-125",
          !viewingMore && showViewMoreButton && "line-clamp-2",
        )}
      >
        {bio}
      </Text>
      {showViewMoreButton && (
        <ViewMoreButton viewingMore={viewingMore} onClick={toggleViewingMore} />
      )}
    </div>
  );
};
