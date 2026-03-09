// Components
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import Image from "next/image";

// Utils
import { cn } from "@/utils/tailwind";
import { textVariants } from "@/components/ui/Typography";

interface RemoveTrackDialogProps {
  uuid: string;
  setRemoveTrackDialogIsOpen: (open: boolean) => void;
  removeTrack: (uuid: string) => void;
}

export const RemoveTrackDialog = ({
  uuid,
  setRemoveTrackDialogIsOpen,
  removeTrack,
}: RemoveTrackDialogProps) => {
  const handleRemoveTrackClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    removeTrack(uuid);
    setRemoveTrackDialogIsOpen(false);
  };

  return (
    <DialogContent aria-describedby={undefined}>
      <DialogHeader>
        <DialogTitle
          className={cn(textVariants({ variant: "text" }), "pt-6 text-center")}
        >
          Remove track from project?
        </DialogTitle>
      </DialogHeader>
      <DialogFooter className="mt-8">
        <Button variant="destructive" onClick={handleRemoveTrackClick}>
          <div className="flex items-center gap-2">
            <Image
              src="/assets/icons/misc/trash-red.svg"
              width={16}
              height={16}
              alt="Remove track"
              className="select-none"
              draggable="false"
            />
            Remove
          </div>
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};
