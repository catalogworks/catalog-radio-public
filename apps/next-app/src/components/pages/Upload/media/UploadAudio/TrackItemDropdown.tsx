// Components
import Image from "next/image";
import { Dialog, DialogTrigger } from "@/components/ui/Dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { Text } from "@/components/ui/Typography";
import { RemoveTrackDialog } from "./RemoveTrackDialog";
import { Button } from "@/components/ui/Button";

// Hooks
import { useState } from "react";

interface TrackItemDropdownProps {
  uuid: string;
  isSingleTrack: boolean;
  removeTrack: (uuid: string) => void;
  editTrack: (uuid: string) => void;
}
export const TrackItemDropdown = ({
  uuid,
  isSingleTrack,
  removeTrack,
  editTrack,
}: TrackItemDropdownProps) => {
  const [removeTrackDialogIsOpen, setRemoveTrackDialogIsOpen] = useState(false);
  return (
    <Dialog
      open={removeTrackDialogIsOpen}
      onOpenChange={setRemoveTrackDialogIsOpen}
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          className="cursor-pointer outline-none ring-0"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="none"
            className="flex h-6 flex-col justify-center px-2 py-4"
            asChild
          >
            <Image
              src="/assets/icons/misc/three-dots-menu.svg"
              alt="Edit track"
              width={16}
              height={16}
              className="h-auto w-auto select-none"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {!isSingleTrack && (
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                editTrack(uuid);
              }}
            >
              <div className="flex items-center gap-3">
                <Image
                  src="/assets/icons/misc/edit.svg"
                  width={12}
                  height={12}
                  alt="Edit track"
                  className="select-none"
                  draggable="false"
                />
                <Text>Edit</Text>
              </div>
            </DropdownMenuItem>
          )}
          <DialogTrigger>
            <DropdownMenuItem>
              <div className="flex items-center gap-3">
                <Image
                  src="/assets/icons/misc/trash-red.svg"
                  width={12}
                  height={12}
                  alt="Remove track"
                  draggable="false"
                  className="h-auto w-auto select-none"
                />
                <Text className="text-destructive">Remove</Text>
              </div>
            </DropdownMenuItem>
          </DialogTrigger>
        </DropdownMenuContent>
      </DropdownMenu>
      <RemoveTrackDialog
        uuid={uuid}
        removeTrack={removeTrack}
        setRemoveTrackDialogIsOpen={setRemoveTrackDialogIsOpen}
      />
    </Dialog>
  );
};
