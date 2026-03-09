// Components
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";

// Utils
import { cn } from "@/utils/tailwind";
import { generateUUID } from "@/utils/id";

// Types
import type { ArtistSearchResult } from "@/types/users";

export const AddArtist = ({
  inputValue,
  sortedResults,
  setArtistToCreate,
}: {
  inputValue: string;
  sortedResults: ArtistSearchResult[];
  setArtistToCreate: React.Dispatch<
    React.SetStateAction<ArtistSearchResult | null>
  >;
}) => {
  const handleAddArtist = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    setArtistToCreate({
      id: generateUUID(),
      name: inputValue,
      handle: inputValue,
    });
  };

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center gap-2 p-4 border-t border-border bg-background absolute bottom-0 left-0 right-0",
        !sortedResults.length && "border-t-0 h-full justify-center",
      )}
    >
      {sortedResults.length > 0 ? (
        <Text>
          Add <span className="font-bold">&apos;{inputValue}&apos;</span> as a
          new artist?
        </Text>
      ) : (
        <Text>
          No results found for{" "}
          <span className="font-bold">&apos;{inputValue}&apos;</span>
        </Text>
      )}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="w-[160px]"
        onClick={handleAddArtist}
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        Add artist
      </Button>
    </div>
  );
};
