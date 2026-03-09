// Components
import { Button, type ButtonProps } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { DownloadMenu } from "@/components/dialogs/Download/DownloadMenu";

// Hooks
import { useLoginAndCheckout } from "@/hooks/useLoginAndCheckout";
import { useUserIsSupporter } from "@/hooks/useUserIsSupporter";
import { useUserIsCreatorOrCollaborator } from "@/hooks/useUserIsCreatorOrCollaborator";
import { useDownloadAudio } from "@/hooks/useAudioDownload";
import { useState } from "react";

// Utils
import { isDevPurchaseDisabled } from "@/utils/misc";
import { cn } from "@/utils/tailwind";

// Types
import type { BuyableRecord, PlayableRecord } from "@/types/selectors";
import type { Address } from "viem";

type DownloadButtonProps = {
  record: PlayableRecord;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  referrerId?: Address;
};

export const DownloadButton = ({
  record,
  referrerId,
  variant = "text",
  size,
  className,
}: DownloadButtonProps) => {
  const userIsSupporter = useUserIsSupporter({ record });
  const userIsCreatorOrCollaborator = useUserIsCreatorOrCollaborator({
    record,
  });
  const { buyRecord } = useLoginAndCheckout(
    record as BuyableRecord,
    referrerId,
  );
  const { downloading, download } = useDownloadAudio(record);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  const disabled = isDevPurchaseDisabled(record.track?.chain_id);
  const showDownload = userIsSupporter || userIsCreatorOrCollaborator;

  if (!showDownload) {
    return (
      <Button
        onClick={buyRecord}
        variant={variant}
        size={size}
        disabled={disabled}
        className={cn(
          "hidden select-none sm:block text-[var(--palette-foreground)]",
          className,
        )}
      >
        buy
      </Button>
    );
  }

  return (
    <DropdownMenu
      open={isDownloadModalOpen}
      onOpenChange={setIsDownloadModalOpen}
    >
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          disabled={downloading}
          className={cn(
            "hidden select-none sm:block text-[var(--palette-foreground)]",
            className,
          )}
          onClick={(e) => {
            e.preventDefault();
            setIsDownloadModalOpen(!isDownloadModalOpen);
          }}
        >
          download
        </Button>
      </DropdownMenuTrigger>
      <DownloadMenu download={download} />
    </DropdownMenu>
  );
};
