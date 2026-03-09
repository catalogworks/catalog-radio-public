// Components
import { CommandItem } from "@/components/ui/Command";
import { Text } from "@/components/ui/Typography";

// Constants
import { IS_PROD_ENV } from "@/constants/env";
import { getResultPath } from "@/utils/search";

// Hooks
import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCommandState } from "cmdk";

// Types
import type { TagHit } from "@catalogworks/search-utils/hits";
import { SearchResultIndexUid } from "@/types/search";
const { TAG } = SearchResultIndexUid;

type TagResultProps = { hit: TagHit; onSelect: () => void };

export const TagResult = ({ hit, onSelect }: TagResultProps) => {
  const count = IS_PROD_ENV
    ? hit.releases_total_count_public_prod
    : hit.releases_total_count_public_dev;

  const path = getResultPath(hit, TAG);
  const router = useRouter();

  const prefetch = useCallback(() => router.prefetch(path), [path, router]);

  const isSelected = useCommandState(({ value }) => value === hit.id);

  useEffect(() => {
    if (isSelected) prefetch();
  }, [isSelected, prefetch]);

  return (
    <CommandItem
      onSelect={onSelect}
      className="flex min-w-0 gap-2 hover:cursor-default hover:bg-transparent data-[selected=true]:bg-transparent"
    >
      <Text
        variant="textSmall"
        className="truncate underline hover:cursor-pointer hover:opacity-50"
      >
        {hit.name}
      </Text>
      <Text
        variant="textSmall"
        className="flex-shrink-0 text-[var(--palette-muted-foreground)]"
      >
        {count}
      </Text>
    </CommandItem>
  );
};
