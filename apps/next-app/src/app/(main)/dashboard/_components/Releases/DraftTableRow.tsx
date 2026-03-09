// Components
import { TableCell, TableRow } from "@/components/ui/Table";
import { Text } from "@/components/ui/Typography";
import { Badge } from "@/components/ui/Badge";
import { Menu } from "./Menu";
import Image from "next/image";
import Link from "next/link";

// Hooks
import { useUser } from "@/store/UserContext";
import { useState } from "react";

// Utils
import { getDisplayedCollaborators } from "@/utils/collaborators";
import { getRecordArtwork } from "@/utils/selectors/record";

// Constants
import { RELEASE_TYPE } from "@/constants/release";

// Types
import type { DashboardDraftReleaseWithCollaborators } from "@/types/selectors";

const MissingArtwork = () => (
  <div className="aspect-square h-12 min-h-12 w-12 min-w-12 select-none rounded-md bg-gradient-to-b from-[#ffffff] via-[#aaaaaa] to-[#8B8B8B]" />
);

type DraftTableRowProps = { draft: DashboardDraftReleaseWithCollaborators };

export const DraftTableRow = ({ draft }: DraftTableRowProps) => {
  const [isDeleted, setIsDeleted] = useState(false);
  const { short_url, title, creator } = draft;
  const { user } = useUser();
  const { artworkAlt, artworkSrc } = getRecordArtwork({ draft });
  const editPath = `/${user?.handle}/edit/${short_url}?draft=true`;

  const showCreator =
    !creator?.is_label || draft.type === RELEASE_TYPE.COMPILATION;

  const isLabel = creator?.is_label;

  const collaborators = getDisplayedCollaborators({ draft });

  if (isDeleted) return <></>;

  return (
    <TableRow className="border-b-0">
      <TableCell className="flex items-center gap-3 xs:gap-4">
        <Link href={editPath}>
          {artworkSrc ? (
            <Image
              src={artworkSrc}
              alt={artworkAlt}
              width={50}
              height={50}
              draggable={false}
              className="aspect-square h-8 min-h-8 w-8 min-w-8 shrink-0 select-none rounded-md object-cover transition hover:opacity-90 active:opacity-80 sm:h-12 sm:min-h-12 sm:w-12 sm:min-w-12"
            />
          ) : (
            <MissingArtwork />
          )}
        </Link>
        <div className="flex flex-col">
          <Link href={editPath} className="w-fit">
            <Text className="max-w-40 truncate text-xs hover:underline 2xs:max-w-48 xs:max-w-64 xs:text-base sm:max-w-100 md:max-w-150">
              {title}
            </Text>
          </Link>
          <div className="flex items-center">
            {showCreator && (
              <Text
                variant="caption"
                className="max-w-40 truncate text-xs 2xs:max-w-48 xs:max-w-64 xs:text-sm sm:max-w-100 md:max-w-150"
              >
                <Link href={`/${creator?.handle}`} className="hover:underline">
                  {creator?.name}
                </Link>
              </Text>
            )}
            {collaborators.map(({ user }, index) => (
              <Text
                variant="caption"
                key={user.id}
                className="max-w-40 truncate text-xs 2xs:max-w-48 xs:max-w-64 xs:text-sm sm:max-w-100 md:max-w-150"
              >
                {!isLabel || index > 0 ? ", " : ""}
                <Link href={`/${user.handle}`} className="hover:underline">
                  {user.name}
                </Link>
              </Text>
            ))}
          </div>
        </div>
      </TableCell>

      <TableCell className="xs:table-cell">
        <Badge variant="status">
          <Image
            src="/assets/icons/misc/draft.svg"
            width="16"
            height="16"
            alt="draft"
            className="mr-1"
          />{" "}
          Draft
        </Badge>
      </TableCell>

      <TableCell className="xs:table-cell">–</TableCell>
      <TableCell className="text-right font-semibold xs:table-cell md:text-left">
        –
      </TableCell>
      <TableCell className="hidden p-0 pr-6 text-right md:table-cell">
        <Menu
          isPrivate={false}
          isRecordCreator={true}
          isScheduled={false}
          onDelete={() => setIsDeleted(true)}
          draft={draft}
          canDelete={true}
          editPath={editPath}
        />
      </TableCell>
    </TableRow>
  );
};
