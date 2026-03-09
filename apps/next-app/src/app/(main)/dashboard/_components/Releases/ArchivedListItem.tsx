// Components
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/Tooltip";
import { TableCell, TableRow } from "@/components/ui/Table";
import { Text } from "@/components/ui/Typography";
import { Badge } from "@/components/ui/Badge";
import Image from "next/image";

// Utils
import {
  getCrTrackSupporterIds,
  getTotalSupportersText,
} from "@/utils/supporters";
import { getRecordArtwork } from "@/utils/selectors/record";
import { formatCrcSalesToUsd } from "@/utils/strings";
import { getSplitAllocationForRecipient } from "@/utils/splits";

// Types
import type { DashboardArchivedTrack } from "@/types/selectors";
import type { SplitConfig } from "@/types/splits";

type ArchivedTableRowProps = { track: DashboardArchivedTrack };

export const ArchivedTableRow = ({ track }: ArchivedTableRowProps) => {
  const { artworkSrc, artworkAlt } = getRecordArtwork({ track });
  const supportersIds = getCrTrackSupporterIds(track);
  const archivedAlbumValue =
    track.cr_album_archived?.[0]?.total_value_received_by_artist ?? 0;
  const crTokenValue = track.cr_token?.[0]?.total_value_received_by_artist;
  const formattedCrcSales = formatCrcSalesToUsd(
    crTokenValue + archivedAlbumValue,
  ).formattedSales;

  const split: SplitConfig | undefined = track.splits?.split;
  const splitPercentage = getSplitAllocationForRecipient(
    split,
    track.artist.id as `0x${string}`,
  );

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <TableRow className="border-b-0">
            <TableCell className="flex items-center gap-3 xs:gap-4">
              <Image
                src={artworkSrc}
                alt={artworkAlt}
                width={50}
                height={50}
                draggable={false}
                className="aspect-square h-8 min-h-8 w-8 min-w-8 shrink-0 select-none rounded-md object-cover transition hover:opacity-90 active:opacity-80 sm:h-12 sm:min-h-12 sm:w-12 sm:min-w-12"
              />
              <div className="flex flex-col">
                <Text className="max-w-40 truncate text-xs 2xs:max-w-48 xs:max-w-64 xs:text-base sm:max-w-100 md:max-w-150">
                  {track.title}
                </Text>
                <div className="flex items-center">
                  <Text
                    variant="caption"
                    className="max-w-40 truncate text-xs 2xs:max-w-48 xs:max-w-64 xs:text-base sm:max-w-100 md:max-w-150"
                  >
                    {track.artist.name}
                  </Text>
                  {track.collaborators.map(({ user }) => (
                    <Text
                      variant="caption"
                      key={user.id}
                      className="max-w-40 truncate text-xs 2xs:max-w-48 xs:max-w-64 xs:text-base sm:max-w-100 md:max-w-150"
                    >
                      ,&nbsp;
                      {user.name}
                    </Text>
                  ))}
                </div>
              </div>
            </TableCell>
            <TableCell className="hidden xs:table-cell">
              <Badge variant="status">
                {splitPercentage ? splitPercentage : 100}%
              </Badge>
            </TableCell>
            <TableCell>
              {getTotalSupportersText(supportersIds.length)}
            </TableCell>
            <TableCell className="font-semibold">{formattedCrcSales}</TableCell>
            <TableCell />
          </TableRow>
        </TooltipTrigger>
        <TooltipContent className="max-w-[245px] px-3 py-2">
          <Text variant="textSmall">
            Archived items still reflect your past sales but can not be edited
            or added back to a release.
          </Text>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
