// Components
import {
  MultiSelector,
  MultiSelectorContent,
  MultiSelectorInput,
  MultiSelectorTrigger,
  MultiSelectorList,
  MultiSelectorItem,
} from "@/components/MultiSelectCommand";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";

// Hooks
import { useController, useWatch } from "react-hook-form";
import { useSearchTags } from "@/hooks/useSearchTags";
import { useCallback, useEffect } from "react";

// Constants
import { MAX_TAGS_PER_RELEASE } from "@/constants/forms/minMax";

// Types
import type { ReleaseCustomField } from "@/types/form";

export const ReleaseTagsInput = ({ control, disabled }: ReleaseCustomField) => {
  const releaseGenre = useWatch({ control, name: "releaseGenre" });

  const { field: releaseTagsField } = useController({
    name: "releaseTags",
    control,
  });
  const releaseTags = releaseTagsField.value;

  const searchDisabled = releaseTags?.length === MAX_TAGS_PER_RELEASE;

  const { sortedTags, setInputValue } = useSearchTags({
    tagsToExclude: [releaseGenre as string, ...(releaseTags ?? [])].filter(
      Boolean,
    ),
  });

  const removeGenreFromTags = useCallback(() => {
    const filteredTags = releaseTags?.filter((tag) => tag !== releaseGenre);
    releaseTagsField.onChange(filteredTags);
  }, [releaseGenre, releaseTags, releaseTagsField]);

  useEffect(() => {
    if (releaseTags?.includes(releaseGenre as string)) {
      removeGenreFromTags();
    }
  }, [releaseGenre, releaseTags, removeGenreFromTags]);

  const handleTagsChange = (updatedTags: string[]) => {
    if (updatedTags.length > MAX_TAGS_PER_RELEASE) return;
    releaseTagsField.onChange(updatedTags);
  };

  const getFieldValue = (field: string[]) => field?.filter(Boolean);

  return (
    <FormField
      control={control}
      name="releaseTags"
      render={({ field }) => (
        <FormItem aria-required>
          <FormLabel>Tags</FormLabel>
          <FormControl>
            <MultiSelector
              maxValues={MAX_TAGS_PER_RELEASE}
              disableSearch={searchDisabled}
              className="h-min"
              onValuesChange={handleTagsChange}
              values={getFieldValue(field.value ?? []) || []}
              onInputChange={setInputValue}
            >
              <MultiSelectorTrigger>
                <MultiSelectorInput
                  placeholder="Add up to 4 tags"
                  disabled={disabled}
                  className="hover:cursor-text"
                />
              </MultiSelectorTrigger>
              <MultiSelectorContent>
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
