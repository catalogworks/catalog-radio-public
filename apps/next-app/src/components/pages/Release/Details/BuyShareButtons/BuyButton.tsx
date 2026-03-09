"use client";

// Components
import { Button } from "@/components/ui/Button";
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

// Types
import type { BuyableRecord, PlayableRecord } from "@/types/selectors";

type BuyProps = {
  record: PlayableRecord;
  formattedPrice: string;
  purchasesDisabled: boolean | undefined;
  isPreviewRoute: boolean;
};

export const BuyButton = ({
  record,
  formattedPrice,
  purchasesDisabled,
  isPreviewRoute,
}: BuyProps) => {
  const userIsSupporter = useUserIsSupporter({ record });
  const userIsCreatorOrCollaborator = useUserIsCreatorOrCollaborator({
    record,
  });
  const { buyRecord } = useLoginAndCheckout(record as BuyableRecord);
  const { downloading, download } = useDownloadAudio(record);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  const showDownload = userIsSupporter || userIsCreatorOrCollaborator;

  if (!showDownload) {
    return (
      <Button
        onClick={buyRecord}
        variant="secondary"
        disabled={isPreviewRoute || purchasesDisabled}
        className="h-11"
      >
        Buy{purchasesDisabled ? "" : ` for ${formattedPrice}`}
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
          variant="secondary"
          disabled={downloading || isPreviewRoute}
          className="h-11"
          onClick={(e) => {
            e.preventDefault();
            setIsDownloadModalOpen(!isDownloadModalOpen);
          }}
        >
          Download
        </Button>
      </DropdownMenuTrigger>
      <DownloadMenu download={download} />
    </DropdownMenu>
  );
};
