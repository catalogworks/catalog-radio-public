// Components
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { textVariants } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import Image from "next/image";

// Utils
import { deleteRelease } from "@/utils/api/releases";
import { deleteDraft } from "@/utils/api/drafts";
import { cn } from "@/utils/tailwind";
import { toast } from "sonner";

// Types
import type {
  DashboardDraftRelease,
  DashboardRelease,
} from "@/types/selectors";
import type { UUID } from "@/types/misc";

interface DeleteReleaseDialogProps {
  release?: DashboardRelease;
  draft?: DashboardDraftRelease;
  onDelete?: () => void;
  setDeleteReleaseDialogIsOpen: (open: boolean) => void;
}

export const DeleteReleaseDialog = ({
  release,
  draft,
  onDelete,
  setDeleteReleaseDialogIsOpen,
}: DeleteReleaseDialogProps) => {
  const type = draft ? "Draft" : "Release";
  const handleRemoveTrackClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    const onComplete = ({ success }: { success: boolean }) => {
      const title = draft?.title || release?.title;
      if (success) {
        onDelete?.();
        toast.success(`${type} "${title}" was deleted successfully`);
      } else {
        toast.error(`Error deleting this ${type.toLowerCase()}`);
      }
    };
    if (draft) {
      const draftTrackIds: UUID[] = draft.draft_tracks
        .map((x) => x.draft_track_id)
        .filter((x) => !!x);
      deleteDraft(draft.id, draftTrackIds).then(onComplete);
    } else if (release) {
      deleteRelease(release.id).then(onComplete);
    }
    setDeleteReleaseDialogIsOpen(false);
  };

  return (
    <DialogContent aria-describedby={undefined}>
      <DialogHeader>
        <DialogTitle
          className={cn(textVariants({ variant: "text" }), "pt-3 text-center")}
        >
          Delete this item?
        </DialogTitle>
      </DialogHeader>
      <DialogDescription className="text-center">
        Your {type.toLowerCase()} will not be recoverable.
      </DialogDescription>
      <DialogFooter>
        <Button variant="destructive" onClick={handleRemoveTrackClick}>
          <div className="flex items-center gap-2">
            <Image
              src="/assets/icons/misc/trash-red.svg"
              width={16}
              height={16}
              alt="Delete release"
              className="select-none"
              draggable={false}
            />
            Delete
          </div>
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};
