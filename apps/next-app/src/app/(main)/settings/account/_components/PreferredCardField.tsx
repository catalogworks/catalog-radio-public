// Components
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";
import { Dialog, DialogTrigger } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { VaultedCard } from "@/components/Cards/VaultedCard";
import { RemoveCardDialog } from "../_components/RemoveConfirmationModal";

// Hooks
import { useState } from "react";
import { type Control, useController } from "react-hook-form";

// Types
import type { AccountSettingsFormValues } from "@/constants/forms/settings";
import type { PayPalVaultResponse } from "@/types/paypal";

type PreferredCardFieldProps = {
  control: Control<AccountSettingsFormValues>;
  paypalVaultResponse?: PayPalVaultResponse;
};

export const PreferredCardField = ({
  control,
  paypalVaultResponse,
}: PreferredCardFieldProps) => {
  const [removeCardDialogIsOpen, setRemoveCardDialogIsOpen] = useState(false);

  const {
    field: { onChange: onChangePreferredCard },
  } = useController({ name: "preferredCard", control });

  return (
    <FormField
      control={control}
      name="preferredCard"
      render={() => (
        <Dialog
          open={removeCardDialogIsOpen}
          onOpenChange={setRemoveCardDialogIsOpen}
        >
          <FormItem>
            <FormLabel>Preferred card</FormLabel>
            <FormControl>
              <VaultedCard card={paypalVaultResponse} className="pr-0">
                <DialogTrigger asChild>
                  <Button
                    type="button"
                    variant="iconGhost"
                    className="opacity-50 transition-opacity duration-200 hover:opacity-100"
                  >
                    <Image
                      src="/assets/icons/misc/trash-white.svg"
                      width={14}
                      height={18}
                      alt="Remove preferred card"
                      className="select-none"
                      draggable="false"
                    />
                  </Button>
                </DialogTrigger>
                <RemoveCardDialog
                  card={paypalVaultResponse}
                  onChangePreferredCard={onChangePreferredCard}
                  setRemoveCardDialogIsOpen={setRemoveCardDialogIsOpen}
                />
              </VaultedCard>
            </FormControl>
            <FormMessage />
          </FormItem>
        </Dialog>
      )}
    />
  );
};
