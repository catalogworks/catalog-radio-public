// Components
import { Button } from "@/components/ui/Button";
import Image from "next/image";

// Hooks
import { useArtistsAndSplits } from "@/store/ArtistsAndSplitsContext";

// Types
import type { UUID } from "@/types/misc";

type AddRowButtonProps = {
  trackUuid?: UUID;
  disabled: boolean;
};

export const AddRowButton = ({ trackUuid, disabled }: AddRowButtonProps) => {
  const { addCollaboratorSplit } = useArtistsAndSplits();

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outlineSecondary"
        size="sm"
        type="button"
        onClick={() => addCollaboratorSplit(trackUuid)}
        disabled={disabled}
        className="w-9 self-start p-0"
      >
        <Image
          src="/assets/icons/misc/add.svg"
          alt="Add split"
          width={10}
          height={10}
        />
      </Button>
    </div>
  );
};
