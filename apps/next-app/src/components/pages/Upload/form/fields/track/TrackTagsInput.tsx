// Components
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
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

// Hooks
import { useController, useWatch } from "react-hook-form";
import { useSearchTags } from "@/hooks/useSearchTags";

// Constants
import { MAX_TAGS_PER_TRACK } from "@/constants/forms/minMax";

type TrackTagsInputProps = {
  uuid: string;
  rootFieldName: `tracks.${number}`;
  disabled: boolean;
};

export const TrackTagsInput = ({
  uuid,
  rootFieldName,
  disabled,
}: TrackTagsInputProps) => {
  const releaseGenre = useWatch({ name: "releaseGenre" });
  const releaseTags = useWatch({ name: "releaseTags" });

  const { field: trackTagsField } = useController({
    name: `${rootFieldName}.trackTags`,
  });

  const trackTags = trackTagsField.value || [];

  const { sortedTags, setInputValue } = useSearchTags({
    tagsToExclude: [
      releaseGenre as string,
      ...releaseTags,
      ...trackTags,
    ].filter(Boolean),
  });

  const handleChange = (updatedTags: string[]) => {
    if (updatedTags.length > MAX_TAGS_PER_TRACK) return;
    trackTagsField.onChange(updatedTags);
  };

  return (
    <FormField
      key={uuid}
      name={`${rootFieldName}.trackTags`}
      render={() => (
        <FormItem aria-required>
          <FormLabel>Tags</FormLabel>
          <FormControl>
            <MultiSelector
              values={trackTags}
              maxValues={MAX_TAGS_PER_TRACK}
              disableSearch={
                trackTagsField.value?.length === MAX_TAGS_PER_TRACK
              }
              onValuesChange={handleChange}
              onInputChange={setInputValue}
              className="h-min"
            >
              <MultiSelectorTrigger>
                <MultiSelectorInput
                  placeholder="Add up to 2 additional tags"
                  disabled={disabled}
                  className="hover:cursor-text"
                />
              </MultiSelectorTrigger>
              <MultiSelectorContent>
                <MultiSelectorList>
                  {sortedTags.map((tag, i) => (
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
