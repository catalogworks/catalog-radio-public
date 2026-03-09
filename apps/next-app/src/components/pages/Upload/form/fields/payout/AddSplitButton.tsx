// Components
import { Button } from "@/components/ui/Button";

// Hooks
import { useArtistsAndSplits } from "@/store/ArtistsAndSplitsContext";

// Types
import type { UUID } from "@/types/misc";

type AddSplitButtonProps = {
  trackUuid?: UUID;
  disabled: boolean;
};

export const AddSplitButton = ({
  trackUuid,
  disabled,
}: AddSplitButtonProps) => {
  const { addCollaboratorSplit } = useArtistsAndSplits();

  return (
    <Button
      variant="outline"
      size="sm"
      type="button"
      onClick={() => addCollaboratorSplit(trackUuid)}
      disabled={disabled}
      className="my-auto"
    >
      Add split
    </Button>
  );
};
