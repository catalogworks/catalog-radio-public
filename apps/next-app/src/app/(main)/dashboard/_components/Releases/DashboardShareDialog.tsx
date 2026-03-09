// Components
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { DialogDescription } from "@radix-ui/react-dialog";
import { Text } from "@/components/ui/Typography";
import { UrlCard } from "@/components/pages/Release/Share/UrlCard";
import { Check } from "@/components/icons/misc/Check";
import { Button } from "@/components/ui/Button";

// Hooks
import { useUser } from "@/store/UserContext";

// Utils
import { getDynamicReleasePath } from "@/utils/selectors/release";
import { resetPrivateLink } from "@/actions/resetPrivateLink";
import { toast } from "sonner";

// Hooks
import { useState, useRef, useEffect } from "react";

// Types
import type { DashboardRelease, ReleaseWithPath } from "@/types/selectors";

// Constants
import { CATALOG_URL } from "@/constants/links";

interface DashboardShareDialogProps {
  release: DashboardRelease;
  shareDialogIsOpen: boolean;
}

export const DashboardShareDialog = ({
  release,
}: DashboardShareDialogProps) => {
  const [privateUrl, setPrivateUrl] = useState(release.private_url as string);
  const [isReset, setIsReset] = useState(false);
  const [saving, setSaving] = useState(false);

  // Timeout ref so we can cancel the pending "link reset" state,
  // even if the component unmounts or a new timeout is scheduled.
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleShareButtonClick = async (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.stopPropagation();
    setSaving(true);
    const { success, privateUrl } = await resetPrivateLink(release);
    if (success && privateUrl) {
      setPrivateUrl(privateUrl);
      setIsReset(true);
      setSaving(false);
      // Clear any existing timer before starting a new one
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
      }
      resetTimeoutRef.current = setTimeout(() => {
        setIsReset(false);
        resetTimeoutRef.current = null;
      }, 2000);
    } else {
      // error
      toast.error(
        "We had trouble resetting your private link. Please try again.",
      );
      setSaving(false);
    }
  };

  // Ensure the timer is cleared when the component unmounts
  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
      }
    };
  }, []);

  const { userId } = useUser();
  const { creator } = release;
  const isCreator = userId === creator.id;

  const path = getDynamicReleasePath(release as ReleaseWithPath)(privateUrl);
  const url = CATALOG_URL + path;
  return (
    <DialogContent className="w-[450px]" aria-describedby={undefined}>
      <DialogHeader>
        <DialogTitle>Private share link</DialogTitle>
      </DialogHeader>
      <DialogDescription className="w-100 text-center text-foreground">
        <UrlCard
          url={url}
          hasCopyButton
          className="justify-between bg-popover"
        />
      </DialogDescription>
      <Text variant="caption">
        This release is set to private and can only be shared using this link.
        {isCreator &&
          " You can reset the private link below if you want to revoke access."}
      </Text>
      {isCreator && (
        <DialogFooter>
          <Button
            disabled={saving}
            variant="secondary"
            onClick={handleShareButtonClick}
          >
            <div className="flex gap-2">
              <div className="my-auto">
                {isReset
                  ? "Link reset"
                  : saving
                    ? "Resetting..."
                    : "Reset link"}
              </div>
              {isReset && (
                <Check title="Success" color="var(--palette-success)" />
              )}
            </div>
          </Button>
        </DialogFooter>
      )}
    </DialogContent>
  );
};
