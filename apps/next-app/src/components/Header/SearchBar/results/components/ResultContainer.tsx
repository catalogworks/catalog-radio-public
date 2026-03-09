// Components
import { CommandItem } from "@/components/ui/Command";

// Hooks
import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCommandState } from "cmdk";

// Utils
import { getResultPath } from "@/utils/search";

// Types
import type { SearchResult, SearchResultIndexUid } from "@/types/search";

type ResultContainerProps = {
  result: SearchResult;
  indexName: SearchResultIndexUid;
  onSelect: () => void;
  children: React.ReactNode;
};

export const ResultContainer = ({
  result,
  indexName,
  onSelect,
  children,
}: ResultContainerProps) => {
  const path = getResultPath(result, indexName);
  const router = useRouter();

  const prefetch = useCallback(() => router.prefetch(path), [path, router]);

  const isSelected = useCommandState(({ value }) => value === result.id);

  useEffect(() => {
    if (isSelected) prefetch();
  }, [isSelected, prefetch]);

  return (
    <CommandItem
      disabled={false}
      value={result.id}
      onSelect={onSelect}
      className="flex h-16 items-center gap-3 !py-0"
    >
      {children}
    </CommandItem>
  );
};
