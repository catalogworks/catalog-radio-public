// Components
import { TableCell, TableRow } from "@/components/ui/Table";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import Image from "next/image";
import Link from "next/link";
import { SupportersCredenza } from "../SupportersCredenza";
import { ArchivedTableRow } from "./ArchivedListItem";
import { Menu } from "./Menu";

// Hooks
import { useUser } from "@/store/UserContext";
import { useState } from "react";

// Utils
import {
  getRecordArtwork,
  getRecordCreator,
  getRecordEditPath,
  getRecordPath,
  getRecordTitle,
  getRecordVisibility,
} from "@/utils/selectors/record";
import {
  getTotalSupportersText,
  getRecordSupporterIds,
} from "@/utils/supporters";
import {
  getDynamicReleasePath,
  getValueReceived,
} from "@/utils/selectors/release";
import { getDisplayedCollaborators } from "@/utils/collaborators";
import { getSplitAllocationForRecipient } from "@/utils/splits";
import { formatCrcSalesToUsd } from "@/utils/strings";
import { formatDate } from "date-fns";

// Constants
import { RELEASE_TYPE } from "@/constants/release";

// Types
import type { DashboardCrTrack, DashboardRecord } from "@/types/selectors";
import type { SplitConfig } from "@/types/splits";

export const ReleaseTableRow = (
  props: DashboardRecord & { showStatus: boolean },
) => {
  const [isDeleted, setIsDeleted] = useState(false);
  const [isSupportersCredenzaOpen, setIsSupportersCredenzaOpen] =
    useState(false);
  const { user, userId } = useUser();

  const { track, release, showStatus } = props;
  const item = track ?? release;

  const { artworkSrc, artworkAlt } = getRecordArtwork(props);

  const isScheduled =
    !!release && !release.is_live && !release.is_hidden_by_artist;

  const isHidden = isScheduled || getRecordVisibility(props);
  const editPath = getRecordEditPath(props) as string; // this component can never be an archived track
  const creator = getRecordCreator(props);
  const ogPath = getRecordPath(props);
  const title = getRecordTitle(props);

  // note: props.release seems to be always available (so empty string path is not possible)
  // TODO: make it a required field
  const privatePath = props.release?.private_url
    ? getDynamicReleasePath(props.release)(props.release?.private_url)
    : "";

  const showCreator = track
    ? !creator.is_label
    : !creator.is_label || release.type === RELEASE_TYPE.COMPILATION;

  const isRecordCreator = user ? creator.id === user?.id : false;
  const path = isHidden && !isRecordCreator ? privatePath : ogPath;

  const sales = getValueReceived(item);
  const { formattedSales } = formatCrcSalesToUsd(sales);

  const collaborators = getDisplayedCollaborators(props);
  const supportersIds = getRecordSupporterIds(props);
  const totalSupporters = supportersIds.length;

  const split: SplitConfig | [] = item?.splits?.split as SplitConfig;
  let splitPercentage = getSplitAllocationForRecipient(split, userId);
  if (splitPercentage === undefined) {
    // handle case where we are looking at other artist's release, that we are a part of
    // but it has no split (i.e. is 100% allocated to the other artist)
    if (track) {
      splitPercentage = track.artist.id === userId ? 100 : 0;
    } else if (release) {
      splitPercentage = release.creator.id === userId ? 100 : 0;
    }
  }

  // Example: "Jan 1, 2024 12:00am"
  const formattedReleaseDate =
    !!release && formatDate(release.release_date, "MMM d, yyyy h:mmaaa");

  const isPrivate = release?.is_hidden_by_artist && !isScheduled;

  const releaseStatusText = isScheduled
    ? `Scheduled for ${formattedReleaseDate}`
    : "Private";

  const statusIcon =
    !!release && !release.is_live && !release.is_hidden_by_artist
      ? "/assets/icons/misc/scheduled.svg"
      : "/assets/icons/misc/private.svg";

  const isArchivedTrack = !!track && !track?.release?.[0]?.id;
  const isLabel = creator.is_label;

  if (isDeleted) return <></>;
  if (isArchivedTrack) return <ArchivedTableRow track={track} />;

  return (
    <TableRow className="border-b-0">
      <TableCell className="flex items-center gap-3 xs:gap-4">
        <Link href={path}>
          <Image
            src={artworkSrc}
            alt={artworkAlt}
            width={50}
            height={50}
            draggable={false}
            className="aspect-square h-8 min-h-8 w-8 min-w-8 shrink-0 select-none rounded-md object-cover transition hover:opacity-90 active:opacity-80 sm:h-12 sm:min-h-12 sm:w-12 sm:min-w-12"
          />
        </Link>
        <div className="flex flex-col">
          <Link href={path} className="w-fit">
            <Text className="max-w-40 truncate text-xs hover:underline 2xs:max-w-96 xs:max-w-48 xs:text-base sm:max-w-48 md:max-w-64">
              {title}
            </Text>
          </Link>
          <div className="flex items-center">
            {showCreator && (
              <Text
                variant="caption"
                className="max-w-40 truncate text-xs 2xs:max-w-48 xs:max-w-48 xs:text-sm sm:max-w-48 md:max-w-48"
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
                className="max-w-40 truncate text-xs 2xs:max-w-48 xs:max-w-48 xs:text-sm sm:max-w-32 md:max-w-48"
              >
                {!isLabel || index > 0 ? ", " : ""}
                <Link href={`/${user.handle}`} className="hover:underline">
                  {user.name}
                </Link>
              </Text>
            ))}
            {!!track && (
              <Text
                variant="caption"
                className="max-w-40 truncate text-xs 2xs:max-w-48 xs:max-w-48 xs:text-base sm:max-w-48 md:max-w-48"
              >
                &nbsp;—&nbsp;
                {(track.release?.[0] as DashboardCrTrack["release"][0]).title ||
                  title}
              </Text>
            )}
          </div>
        </div>
      </TableCell>
      {showStatus && (
        <TableCell className="xs:table-cell">
          <Badge variant="status">
            <Image
              src={statusIcon}
              width="16"
              height="16"
              alt="draft"
              className="mr-1"
            />{" "}
            {releaseStatusText}
          </Badge>
        </TableCell>
      )}
      {!showStatus && (
        <TableCell className="xs:table-cell">
          <Badge variant="status">
            {splitPercentage !== undefined ? splitPercentage : 100}%
          </Badge>
        </TableCell>
      )}

      <TableCell className="xs:table-cell">
        <Button
          variant="text"
          disabled={!totalSupporters}
          className={`text-sm disabled:opacity-100 whitespace-nowrap ${
            totalSupporters > 0
              ? "hover:underline cursor-pointer"
              : "hover:no-underline cursor-auto"
          }`}
          onClick={() => setIsSupportersCredenzaOpen(true)}
        >
          {getTotalSupportersText(totalSupporters)}
        </Button>
      </TableCell>
      <TableCell className="text-right font-semibold xs:table-cell md:text-left">
        {formattedSales}
      </TableCell>
      <TableCell className="hidden p-0 pr-3 text-right sm:table-cell">
        {(isRecordCreator || isScheduled || isPrivate) && (
          <Menu
            release={release}
            canDelete={
              !!release &&
              isRecordCreator &&
              (isPrivate || isScheduled || !supportersIds.length)
            }
            onDelete={() => setIsDeleted(true)}
            editPath={`/${editPath}`}
            isPrivate={Boolean(isPrivate)}
            isScheduled={isScheduled}
            isRecordCreator={isRecordCreator}
          />
        )}
      </TableCell>
      {supportersIds.length > 0 && (
        <SupportersCredenza
          isOpen={totalSupporters > 0 && isSupportersCredenzaOpen}
          supportersIds={supportersIds}
          onOpenChange={setIsSupportersCredenzaOpen}
        />
      )}
    </TableRow>
  );
};
