// Components
import {
  Credenza,
  CredenzaBody,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
} from "@/components/ui/Credenza";
import { ReferralRewardsIntroContent } from "./ReferralRewardsIntroContent";

// Hooks
import { useCallback } from "react";
import { useUser } from "@/store/UserContext";

// Utils
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { toast } from "sonner";

// Actions
import { updateCRReferralRewards } from "@/actions/updateCRReferralRewards";

export const ReferralRewardsIntroCredenza = ({
  hide,
}: { hide: () => void }) => {
  const { jwt, session } = useUser();
  const handleSave = useCallback(
    (enabled: boolean) => {
      if (session?.address) {
        updateCRReferralRewards(session.address, enabled, jwt, {
          setIsOnboardedToReferralRewards: true,
        }).then((res) => {
          if (!res.success) {
            toast.error("There was a problem saving your settings.");
          }
        });
      }
      hide();
    },
    [jwt, session],
  );

  return (
    <Credenza open={true}>
      <CredenzaContent showCloseIcon={false} className="w-full sm:w-[471px]">
        <VisuallyHidden>
          <CredenzaHeader>
            <CredenzaTitle className="text-center">Intro</CredenzaTitle>
          </CredenzaHeader>
        </VisuallyHidden>
        <CredenzaBody className="flex flex-col items-center gap-5">
          <ReferralRewardsIntroContent onSave={handleSave} isExiting={false} />
        </CredenzaBody>
      </CredenzaContent>
    </Credenza>
  );
};
