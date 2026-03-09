// Components
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/Form";
import {
  MultiSelector,
  MultiSelectorContent,
  MultiSelectorInput,
  MultiSelectorTrigger,
  MultiSelectorList,
  MultiSelectorItem,
} from "@/components/MultiSelectCommand";
import { ChevronDown } from "lucide-react";

// Hooks
import { useState } from "react";
import { useController } from "react-hook-form";
import { useSearchTags } from "@/hooks/useSearchTags";

// Types
import type { ReleaseCustomField } from "@/types/form";

export const ReleaseGenreInput = ({
  control,
  disabled,
}: ReleaseCustomField) => {
  const { field: releaseGenreField } = useController({
    name: "releaseGenre",
  });
  const [genre, setGenre] = useState(
    releaseGenreField.value ? [releaseGenreField.value] : ["None"],
  );

  const { sortedTags, setInputValue } = useSearchTags({
    tagsToExclude: [releaseGenreField.value],
  });

  const handleChange = (selectedGenre: string[]) => {
    const newGenre = selectedGenre[selectedGenre.length - 1];
    setGenre(newGenre ? [newGenre] : []);
    releaseGenreField.onChange(newGenre);
  };

  const handleTriggerClick = () => {
    if (genre.length === 1 && genre[0] === "None") {
      setGenre([]);
    }
  };

  const handleBlur = () => {
    if (genre.length === 0) {
      setGenre(["None"]);
      releaseGenreField.onChange("");
    }
  };

  return (
    <FormField
      control={control}
      name="releaseGenre"
      render={() => (
        <FormItem>
          <FormLabel>Genre</FormLabel>
          <FormControl>
            <MultiSelector
              onClick={handleTriggerClick}
              onBlur={handleBlur}
              maxValues={1}
              onValuesChange={handleChange}
              onInputChange={setInputValue}
              values={genre}
              className="h-min"
            >
              <MultiSelectorTrigger showBadge={false} openOnClick={true}>
                <MultiSelectorInput
                  placeholder="Search genres..."
                  resetValueOnKeyDown={!!releaseGenreField.value}
                  disabled={disabled}
                />
                <ChevronDown className="ml-2 h-6 w-6 shrink-0 opacity-50" />
              </MultiSelectorTrigger>
              <MultiSelectorContent className="w-full">
                <MultiSelectorList>
                  {sortedTags.map((tag) => (
                    <MultiSelectorItem key={tag} value={tag}>
                      {tag}
                    </MultiSelectorItem>
                  ))}
                </MultiSelectorList>
              </MultiSelectorContent>
            </MultiSelector>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
