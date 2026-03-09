"use client";

// Components
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import {
  CredenzaBody,
  CredenzaDescription,
  CredenzaFooter,
} from "@/components/ui/Credenza";
import { Spinner } from "@/components/ui/Spinner";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { ShareOnXButton } from "@/components/pages/Release/Share/ShareOnXButton";
import { DownloadMenu } from "@/components/dialogs/Download/DownloadMenu";

// Hooks
import { useDownloadAudio } from "@/hooks/useAudioDownload";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useCheckout } from "@/store/CheckoutContext";
import { useReferral } from "@/store/ReferralContext";
import { useState } from "react";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { getCollaboratorsString } from "@/utils/collaborators";
import { cn } from "@/utils/tailwind";

// Constants
import { CHECKOUT_FLOW } from "@/constants/mixpanel";

// Types
import type { CheckoutData } from "@/types/selectors";

export const SuccessView = ({
  checkoutData,
}: { checkoutData: CheckoutData }) => {
  const isDesktop = useMediaQuery();
  const { inputtedPrice, isUsdcPayment } = useCheckout();
  const { downloading, download } = useDownloadAudio(checkoutData, true);
  const { referralCode } = useReferral();
  const {
    title,
    creator,
    displayedCollaborators,
    showCreator,
    artworkSrc,
    artworkAlt,
    getTwitterHref,
  } = flattenPlayableRecord(checkoutData);

  const twitterHref = getTwitterHref(referralCode || undefined);

  const [isBackgroundLoaded, setIsBackgroundLoaded] = useState(false);

  const description = inputtedPrice ? (
    <>
      {creator.name} appreciates your support.
      <br />
      Thank you for listening & enjoying!
    </>
  ) : (
    <>
      Thank you for listening & enjoying.
      <br />
      Share or purchase to support the artist!
    </>
  );

  return (
    <>
      {!isBackgroundLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Spinner
            color="var(--palette-muted)"
            accentColor="var(--palette-primary)"
          />
        </div>
      )}

      <div
        className={cn(
          "transition-opacity duration-1000",
          isBackgroundLoaded ? "opacity-100" : "opacity-0",
        )}
      >
        <div
          className={cn(
            "absolute inset-0 -z-10 w-full bg-[linear-gradient(180deg,rgba(217,217,217,0.00)_-27.79%,rgba(0,0,0,0.22)_13.15%,rgba(38,38,38,0.70)_80.94%)] blur-2xl",
            isDesktop ? "h-[420px]" : "h-full",
          )}
        />
        <div
          className={cn(
            "-z-11 absolute inset-0 w-full overflow-hidden",
            isDesktop ? "rounded-2xl" : "rounded-3xl",
          )}
        >
          <Image
            src={artworkSrc}
            alt={artworkAlt}
            width={420}
            height={420}
            quality={25}
            className="absolute inset-0 -z-10 w-full opacity-40 blur-2xl"
            onLoad={() => setIsBackgroundLoaded(true)}
            priority
          />
        </div>
      </div>

      <div
        className={cn(
          "transition-opacity duration-1000 delay-1000",
          isBackgroundLoaded ? "opacity-100" : "opacity-0",
        )}
      >
        <CredenzaBody className="relative flex w-full flex-col items-center justify-center gap-6 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="relative aspect-square h-[180px] w-[180px]">
              <Image
                src={artworkSrc}
                alt={artworkAlt}
                fill
                className="rounded-xl object-cover"
              />
            </div>
            <div>
              <Text className="text-lg">{title}</Text>
              <Text className="text-lg text-[var(--palette-muted-foreground)]">
                {showCreator && creator.name}
                {getCollaboratorsString({
                  collaborators: displayedCollaborators,
                  showComma: !creator.isLabel,
                })}
              </Text>
            </div>
          </div>
          <CredenzaDescription className="px-4">
            {description}
          </CredenzaDescription>
          <CredenzaFooter className="flex w-full !flex-col gap-3">
            <div className="flex w-full gap-2">
              <ShareOnXButton
                twitterHref={twitterHref}
                record={checkoutData}
                location={CHECKOUT_FLOW}
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="primaryDropdownTrigger"
                    disabled={downloading}
                  >
                    {downloading ? "Downloading..." : "Download"}
                  </Button>
                </DropdownMenuTrigger>
                <DownloadMenu download={download} />
              </DropdownMenu>
            </div>
            {!!inputtedPrice && (
              <div className="!m-0 mx-auto items-center pt-3">
                <Text
                  className={cn(
                    "text-center text-sm text-[var(--palette-muted-foreground)] whitespace-nowrap",
                    !isUsdcPayment && "w-full",
                  )}
                >
                  Listen and download via your profile at any time
                </Text>
              </div>
            )}
          </CredenzaFooter>
        </CredenzaBody>
      </div>
    </>
  );
};
