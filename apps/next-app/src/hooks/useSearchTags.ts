// Hooks
import { useState, useMemo, useEffect } from "react";

// Utils
import { fetchTags } from "@/utils/tags";

interface SearchTagsProps {
  tagsToExclude: string[];
}

export const useSearchTags = ({ tagsToExclude }: SearchTagsProps) => {
  const [tags, setTags] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    const getTags = async () => {
      const fetchedTags = await fetchTags();
      if (fetchedTags) setTags(fetchedTags);
    };
    getTags();
  }, []);

  const sortedTags = useMemo(() => {
    const filteredTags = tagsToExclude.length
      ? tags.filter((tag) => !tagsToExclude.includes(tag))
      : tags;

    const inputLower = inputValue.toLowerCase();

    const compareTagsWithInput = (a: string, b: string): number => {
      const aStartsWith = a.startsWith(inputLower);
      const bStartsWith = b.startsWith(inputLower);
      const aIncludes = a.includes(inputLower);
      const bIncludes = b.includes(inputLower);

      if (aStartsWith !== bStartsWith) return aStartsWith ? -1 : 1;
      if (aIncludes !== bIncludes) return aIncludes ? -1 : 1;
      return a.localeCompare(b);
    };

    return filteredTags.sort(compareTagsWithInput);
  }, [tags, tagsToExclude, inputValue]);

  return { sortedTags, setInputValue };
};
