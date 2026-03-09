"use client";

// Components
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/Sheet";
import { Separator } from "@/components/ui/Separator";
import { Button } from "@/components/ui/Button";
import { TagButton } from "./TagButton";

// Utils
import { getReleaseCountForTag } from "@/utils/tags";

// Hooks
import { useState } from "react";

// Types
import type { TagWithCount } from "@/types/selectors";
import type { UUID } from "@/types/misc";

type TagsSidebarProps = {
  tags: TagWithCount[];
  currentTagId?: UUID;
  numTotalReleases: number;
};

const TagsList = ({
  tags,
  currentTagId,
  numTotalReleases,
}: TagsSidebarProps) => (
  <ul className="flex w-full min-w-0 flex-col gap-1 md:py-2">
    <li className="group/menu-item relative">
      <TagButton
        label="All tags"
        count={numTotalReleases}
        href="/explore"
        isActive={!currentTagId}
        className="h-10 text-foreground"
      />
    </li>

    <Separator className="my-1" />

    {tags.map((tag) => (
      <li key={tag.id} className="group/menu-item relative">
        <TagButton
          label={tag.name}
          count={getReleaseCountForTag(tag)}
          href={`explore?tagId=${tag.id}`}
          isActive={currentTagId === tag.id}
          className="text-foreground"
        />
      </li>
    ))}
  </ul>
);

export const MobileTagsSidebar = ({
  tags,
  currentTagId,
  numTotalReleases,
}: TagsSidebarProps) => {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="my-6 md:hidden">
          Filter tags
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="flex h-full w-75 flex-col border-sidebar-border bg-background p-0 pt-10 text-foreground"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <SheetTitle className="sr-only px-3">Tags Filter</SheetTitle>
        <SheetDescription className="sr-only px-3">
          Filter and browse releases by tags
        </SheetDescription>
        <div className="scrollbar-none flex-1 overflow-y-auto px-3 py-4">
          <TagsList
            tags={tags}
            currentTagId={currentTagId}
            numTotalReleases={numTotalReleases}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
};

export const TagsSidebar = ({
  tags,
  currentTagId,
  numTotalReleases,
}: TagsSidebarProps) => (
  <aside className="sticky top-18 w-75 flex-none self-start rounded-lg border border-sidebar-border bg-background px-2 shadow max-md:hidden">
    <div className="scrollbar-none h-[calc(100vh-200px)] overflow-y-auto">
      <TagsList
        tags={tags}
        currentTagId={currentTagId}
        numTotalReleases={numTotalReleases}
      />
    </div>
  </aside>
);
