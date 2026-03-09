// Components
import { Heading } from "@/components/ui/Typography";
import Link from "next/link";

// Utils
import { cn } from "@/utils/tailwind";

// Types
import type { Users } from "@/gql/types/__generated__/hasura/graphql";

type CreatorLinkProps = {
  creator: Pick<Users, "handle" | "name">;
  showComma?: boolean;
  isMobile?: boolean;
  isLast?: boolean;
};

export const CreatorLink = ({
  creator,
  showComma = false,
  isMobile = false,
  isLast = false,
}: CreatorLinkProps) => (
  <Heading
    variant="h5"
    as="h2"
    className={cn(
      "leading-none sm:text-muted-foreground text-[var(--palette-muted-foreground)]",
      isMobile && "text-md",
      showComma && "mr-1",
      isLast ? "truncate" : "whitespace-nowrap",
    )}
  >
    <Link href={`/${creator.handle}`} className="hover:underline">
      {creator.name}
    </Link>
    {showComma && ","}
  </Heading>
);
