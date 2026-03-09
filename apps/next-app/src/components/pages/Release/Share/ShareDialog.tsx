"use client";

// Components
import { ReferralRewardsTooltip } from "./ReferralRewardsTooltip";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Heading } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { UrlCard } from "./UrlCard";
import { Share } from "@/components/icons/misc/Share";
import Image from "next/image";
import {
  Credenza,
  CredenzaContent,
  CredenzaTitle,
  CredenzaTrigger,
} from "@/components/ui/Credenza";

// Utils
import {
  flattenPlayableRecord,
  getRecordArtistText,
} from "@/utils/selectors/record";
import { constructReferralLink } from "@/utils/referralRewards";

// Hooks
import { useReferral } from "@/store/ReferralContext";

// Types
import type { PlayableRecord } from "@/types/selectors";

type ShareDialogProps = PlayableRecord & { disabled: boolean };

export const ShareDialog = (props: ShareDialogProps) => {
  const { title, artworkSrc, artworkAlt, isReferralRewardsEnabled, url } =
    flattenPlayableRecord(props);
  const { referralCode } = useReferral();
  const { disabled } = props;
  const artistText = getRecordArtistText(props);

  return (
    <Credenza>
      <CredenzaTrigger asChild>
        <Button variant="icon" disabled={disabled}>
          <Share color="var(--palette-secondary-foreground)" />
        </Button>
      </CredenzaTrigger>
      <CredenzaContent
        aria-describedby={undefined}
        className="flex min-w-[100px] sm:min-w-[429px] flex-col items-center gap-6 p-7"
      >
        <VisuallyHidden>
          <CredenzaTitle>
            Share {title} by {artistText}
          </CredenzaTitle>
        </VisuallyHidden>
        <Image
          src={artworkSrc}
          alt={artworkAlt}
          width={200}
          height={200}
          className="aspect-square min-h-50 min-w-50 shrink-0 rounded-xl bg-[var(--palette-card)] object-cover"
        />
        <div className="flex w-full flex-grow flex-col gap-4 truncate px-1">
          <div className="flex flex-col gap-1 text-center">
            <Heading className="text-xl font-medium">{title}</Heading>
            <Heading
              as="h5"
              className="truncate text-[var(--palette-muted-foreground)]"
            >
              {artistText}
            </Heading>
          </div>
          <UrlCard
            url={constructReferralLink(
              url,
              referralCode ? { referral_code: referralCode } : {},
            )}
            hasCopyButton
            className="w-full"
          />
        </div>
        <ReferralRewardsTooltip
          isReferralRewardsEnabled={isReferralRewardsEnabled}
        />
      </CredenzaContent>
    </Credenza>
  );
};
