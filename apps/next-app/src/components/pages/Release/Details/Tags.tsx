// Components
import { buttonVariants } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Typography";
import Link from "next/link";

// Types
import type { Tag } from "@/types/selectors";
import { cn } from "@/utils/tailwind";

type TagsProps = { tags: Tag[] };

export const Tags = ({ tags }: TagsProps) => (
  <div className="flex flex-col gap-2">
    <Heading variant="textEmphasis">Tags</Heading>
    <div className="flex flex-wrap gap-3">
      {tags.map(({ id, name }) => (
        <Link
          key={id}
          href={`/explore?tagId=${id}`}
          className={cn(
            buttonVariants({ variant: "textUnderline" }),
            "whitespace-nowrap",
          )}
        >
          {name}
        </Link>
      ))}
    </div>
  </div>
);
