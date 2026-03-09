// Components
import {
  Form,
  FormField,
  FormLabel,
  FormItem,
  FormControl,
} from "@/components/ui/Form";
import {
  CredenzaBody,
  CredenzaDescription,
  CredenzaFooter,
} from "@/components/ui/Credenza";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";

// Hooks
import { useForm } from "react-hook-form";

// Utils
import { zodResolver } from "@hookform/resolvers/zod";
import { formatUsd } from "@/utils/strings";

// Constants
import {
  RECIPIENT_FORM_SCHEMA,
  type RecipientFormValues,
} from "@/constants/forms/withdraw";
import { WITHDRAWAL_VIEW } from "@/constants/withdraw";
const { BANK_WITHDRAWAL, REVIEW_TX } = WITHDRAWAL_VIEW;

// Types
import type { Address } from "viem";

type AddressInputViewProps = {
  withdrawAmount: number;
  recipient: Address | undefined;
  setRecipient: (recipient: Address) => void;
  setView: (view: WITHDRAWAL_VIEW) => void;
};

export const AddressInputView = ({
  withdrawAmount,
  recipient,
  setRecipient,
  setView,
}: AddressInputViewProps) => {
  const form = useForm<RecipientFormValues>({
    resolver: zodResolver(RECIPIENT_FORM_SCHEMA),
    defaultValues: { recipient: recipient ?? ("" as Address) },
  });

  const { control, formState, handleSubmit } = form;

  const onSubmit = () => {
    setRecipient(form.getValues().recipient as Address);
    setView(REVIEW_TX);
  };

  return (
    <>
      <CredenzaBody className="flex flex-col gap-6">
        <div className="flex h-12 items-center justify-between rounded-lg bg-popover p-4">
          <Text variant="textSmall">Withdrawal amount</Text>
          <Text variant="textSmall">
            {formatUsd(withdrawAmount).substring(1)} USDC
          </Text>
        </div>
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormField
              control={control}
              name="recipient"
              render={({ field }) => (
                <FormItem aria-required>
                  <FormLabel>Recipient address (Base network)</FormLabel>
                  <FormControl>
                    <Input placeholder="Paste address" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </form>
        </Form>
        <CredenzaDescription>
          Ensure you&apos;re sending USDC to a valid address on the Base
          network. Sending earnings to the wrong address could mean losing your
          funds.&nbsp;
          <Link
            href="mailto:help@catalog.works"
            className="underline hover:text-primary-hover"
          >
            Please contact us for assistance if you&apos;re unsure
          </Link>
          .
        </CredenzaDescription>
      </CredenzaBody>
      <CredenzaFooter className="flex gap-2">
        <Button variant="secondary" onClick={() => setView(BANK_WITHDRAWAL)}>
          Go back
        </Button>
        <Button onClick={onSubmit} disabled={!formState.isValid}>
          Review
        </Button>
      </CredenzaFooter>
    </>
  );
};
