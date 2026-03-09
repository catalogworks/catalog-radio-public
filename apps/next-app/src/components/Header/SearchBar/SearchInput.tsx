// Components
import { CommandInput } from "@/components/ui/Command";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/tailwind";
import { X } from "@/components/icons/misc/X";

// Types
interface SearchInputProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  inputText: string;
  isFocused: boolean;
  isAboutPage: boolean;
  setInputText: (text: string) => void;
  handleBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  handleFocus: () => void;
  handleClear: () => void;
}

export const SearchInput = ({
  inputRef,
  inputText,
  isFocused,
  isAboutPage,
  setInputText,
  handleBlur,
  handleFocus,
  handleClear,
}: SearchInputProps) => {
  return (
    <div
      className={cn(
        "relative flex items-center transition-all duration-200 ease-in-out",
        isFocused && "max-sm:px-1 max-sm:py-3 max-sm:border-b",
        isFocused && isAboutPage && "max-sm:!bg-[var(--palette-background)]",
      )}
    >
      <CommandInput
        ref={inputRef}
        value={inputText}
        onValueChange={setInputText}
        onBlur={handleBlur}
        onFocus={handleFocus}
        placeholder="Search artists, labels, releases, or tags"
        className={cn(
          "w-full transition-all duration-200",
          "max-sm:border-none max-sm:group:not(:focus-within):pl-0", // mobile styles
          isAboutPage && "!bg-transparent sm:!bg-[#181818]/60 sm:backdrop-blur-xl",
        )}
        innerClassName={cn(
          "max-sm:placeholder:text-transparent", // hide placeholder on mobile
          isAboutPage && "!bg-transparent",
        )}
      />
      {(isFocused || inputText) && (
        <Button
          onClick={handleClear}
          variant="ghost"
          size="icon"
          className="absolute right-4 h-8 w-8 shrink-0 sm:hidden"
        >
          <X
            title="Clear search"
            size={24}
            color="var(--palette-muted-foreground)"
          />
          <span className="sr-only">Clear search</span>
        </Button>
      )}
    </div>
  );
};
