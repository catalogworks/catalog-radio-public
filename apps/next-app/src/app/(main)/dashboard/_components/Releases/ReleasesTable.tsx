// Components
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { ReleaseTableRow } from "./ReleaseTableRow";
import { DraftTableRow } from "./DraftTableRow";
import Link from "next/link";

// Utils
import { cn } from "@/utils/tailwind";

// Types
import type {
  DashboardArchivedTrack,
  DashboardDraftReleaseWithCollaborators,
  DashboardItem,
  DashboardRelease,
  DashboardTrack,
} from "@/types/selectors";
import { DASHBOARD_TABS } from "../Navigation";
const { PRIVATE, ARCHIVED } = DASHBOARD_TABS;

type ReleasesTableProps = {
  tab: DASHBOARD_TABS;
  page: number;
  publicItems: DashboardItem[];
  privateItems: DashboardItem[];
  archivedTracks: DashboardArchivedTrack[];
};
const RESULTS_PER_PAGE = 5;
const NUM_COLUMNS = 5;

const getItemsForPage = (page: number, items: DashboardItem[]) => {
  const start = (page - 1) * RESULTS_PER_PAGE;
  const end = start + RESULTS_PER_PAGE;
  return items.slice(start, end);
};

export const ReleasesTable = ({
  tab,
  page,
  publicItems,
  privateItems,
  archivedTracks,
}: ReleasesTableProps) => {
  const itemsForPage = getItemsForPage(
    page,
    tab === PRIVATE
      ? privateItems
      : tab === ARCHIVED
        ? archivedTracks
        : publicItems,
  );
  const noItems =
    tab === PRIVATE
      ? !privateItems.length
      : tab === ARCHIVED
        ? !archivedTracks.length
        : !publicItems.length;

  const isPrivate = tab === PRIVATE;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead
            className={cn(
              isPrivate
                ? "w-[40%] xs:w-[35%] lg:w-[40%]"
                : "w-[70%] xs:w-4/6 lg:w-[70%]",
            )}
          >
            Item
          </TableHead>
          {isPrivate && (
            <TableHead className="w-[30%] xs:table-cell">Status</TableHead>
          )}
          {!isPrivate && <TableHead className="xs:table-cell">Split</TableHead>}
          <TableHead className="xs:table-cell">Supporters</TableHead>
          <TableHead className="text-right xs:table-cell md:text-left">
            Sales
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {noItems ? (
          <TableRow>
            <TableCell
              colSpan={NUM_COLUMNS}
              className="h-45 text-center text-base"
            >
              You haven&apos;t released yet!
              <br />
              <Link href="/upload" className="underline active:opacity-75">
                Upload music
              </Link>
            </TableCell>
          </TableRow>
        ) : (
          itemsForPage.map((item) => {
            const isRelease = "tracks" in item;
            const isDraft = "isDraft" in item && item.isDraft;
            if (isDraft) {
              return (
                <DraftTableRow
                  key={item.id}
                  draft={item as DashboardDraftReleaseWithCollaborators}
                />
              );
            }
            return (
              <ReleaseTableRow
                key={item.id}
                showStatus={isPrivate}
                {...(isRelease
                  ? { release: item as DashboardRelease }
                  : { track: item as DashboardTrack })}
              />
            );
          })
        )}
      </TableBody>
    </Table>
  );
};
