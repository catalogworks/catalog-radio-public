// Components
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { Skeleton } from "@/components/ui/Skeleton";

// Hoooks
import { useUser } from "@/store/UserContext";

// Utils
import { deletePreferredCardForUser } from "@/actions/users";

// Types
import type { Address } from "viem";
import type { PayPalVaultResponse } from "@/types/paypal";

interface RemoveCardDialogProps {
  onChangePreferredCard: (x: boolean) => void;
  setRemoveCardDialogIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  card?: PayPalVaultResponse;
}

export const RemoveCardDialog = ({
  setRemoveCardDialogIsOpen,
  onChangePreferredCard,
  card,
}: RemoveCardDialogProps) => {
  const { user, jwt } = useUser();

  const handleRemoveCardClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (user?.id) {
      deletePreferredCardForUser(user?.id as Address, jwt);
    }
    onChangePreferredCard(false);
    setRemoveCardDialogIsOpen(false);
  };

  return (
    <DialogContent aria-describedby={undefined}>
      <DialogHeader>
        <DialogTitle className="flex pt-6">
          <div className="mx-auto flex gap-2">
            Remove card ending with{" "}
            {card?.payment_source.card.last_digits || (
              <Skeleton className="h-5 w-12" />
            )}
          </div>
        </DialogTitle>
      </DialogHeader>
      <DialogFooter className="mt-8">
        <Button
          variant="secondary"
          onClick={() => setRemoveCardDialogIsOpen(false)}
        >
          Cancel
        </Button>
        <Button variant="destructive" onClick={handleRemoveCardClick}>
          <div className="flex items-center gap-2">
            <Image
              src="/assets/icons/misc/trash-red.svg"
              width={16}
              height={16}
              alt="Remove track"
              draggable="false"
              className="h-auto w-auto select-none"
            />
            Remove
          </div>
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};
