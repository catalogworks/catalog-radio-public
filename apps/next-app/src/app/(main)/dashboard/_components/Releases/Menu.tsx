// Components
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/DropdownMenu";
import { Text } from "@/components/ui/Typography";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";
import { DeleteReleaseDialog } from "./DeleteReleaseDialog";
import { DashboardShareDialog } from "./DashboardShareDialog";

// Hooks
import { useState } from "react";

// Types
import type {
  DashboardDraftRelease,
  DashboardRelease,
} from "@/types/selectors";

export const Menu = ({
  draft,
  isPrivate,
  isScheduled,
  isRecordCreator,
  release,
  canDelete,
  editPath,
  onDelete,
}: {
  isRecordCreator: boolean;
  release?: DashboardRelease;
  isPrivate: boolean;
  isScheduled: boolean;
  draft?: DashboardDraftRelease;
  canDelete?: boolean;
  editPath: string;
  onDelete?: () => void;
}) => {
  const [deleteReleaseDialogIsOpen, setDeleteReleaseDialogIsOpen] =
    useState(false);
  const [shareDialogIsOpen, setShareDialogIsOpen] = useState(false);

  const handleShareClick = () => {
    setShareDialogIsOpen(true);
  };

  const handleDeleteClick = () => {
    setDeleteReleaseDialogIsOpen(true);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          onClick={(e) => e.stopPropagation()}
          className="max-sm:hidden"
          asChild
        >
          <Button variant="iconGhost">
            <Image
              src="/assets/icons/misc/three-dots-menu.svg"
              alt="Edit track"
              width={20}
              height={20}
              draggable={false}
              className="h-5 w-5 select-none"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {(isPrivate || isScheduled) && (
            <DropdownMenuItem onClick={handleShareClick}>
              <div className="flex items-center gap-3">
                <div className="flex w-5 justify-center">
                  <Image
                    src="/assets/icons/misc/share.svg"
                    width={18}
                    height={18}
                    alt="Share"
                    className="select-none"
                    draggable={false}
                  />
                </div>
                <Text className="font-bold">Share</Text>
              </div>
            </DropdownMenuItem>
          )}
          {isRecordCreator && (
            <Link href={editPath}>
              <DropdownMenuItem>
                <div className="flex items-center gap-3">
                  <div className="flex w-5 justify-center">
                    <Image
                      src="/assets/icons/misc/edit.svg"
                      width={12}
                      height={12}
                      alt="Edit track"
                      className="select-none"
                      draggable={false}
                    />
                  </div>
                  <Text className="font-bold">Edit</Text>
                </div>
              </DropdownMenuItem>
            </Link>
          )}
          {canDelete && (
            <DropdownMenuItem onClick={handleDeleteClick}>
              <div className="flex items-center gap-3">
                <div className="flex w-5 justify-center">
                  <Image
                    src="/assets/icons/misc/trash-red.svg"
                    width={8}
                    height={8}
                    alt="Delete Release"
                    draggable={false}
                    className="h-auto w-auto select-none"
                  />
                </div>
                <Text className="text-destructive">Delete</Text>
              </div>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={shareDialogIsOpen} onOpenChange={setShareDialogIsOpen}>
        {release && (
          <DashboardShareDialog
            shareDialogIsOpen={shareDialogIsOpen}
            release={release}
          />
        )}
      </Dialog>

      <Dialog
        open={deleteReleaseDialogIsOpen}
        onOpenChange={setDeleteReleaseDialogIsOpen}
      >
        <DeleteReleaseDialog
          release={release}
          draft={draft}
          onDelete={onDelete}
          setDeleteReleaseDialogIsOpen={setDeleteReleaseDialogIsOpen}
        />
      </Dialog>
    </>
  );
};
