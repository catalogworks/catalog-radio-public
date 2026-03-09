// Components
import {
  Form,
  FormField,
  FormLabel,
  FormItem,
  FormControl,
} from "@/components/ui/Form";
import { CredenzaBody, CredenzaFooter } from "@/components/ui/Credenza";
import { Text, textVariants } from "@/components/ui/Typography";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { CustomError } from "@/components/CustomError";

// Hooks
import { useSigningFunction } from "@/hooks/useSigningFunction";
import { useUser } from "@/store/UserContext";
import { useForm } from "react-hook-form";
import { useState } from "react";

// Utils
import { constructAuthorizedUsdcTransferArgs } from "@/utils/signatures/signatures";
import { setContext, captureException } from "@sentry/nextjs";
import { formatUsd, truncateAddress } from "@/utils/strings";
import { getBasescanUrlForAddress } from "@/utils/links";
import { zodResolver } from "@hookform/resolvers/zod";
import { getChainIdForEnv } from "@/utils/chains";
import { detectRejectedTx } from "@/utils/misc";
import { cn } from "@/utils/tailwind";

// Actions
import { withdrawUsdc } from "@/actions/usdc";

// Constants
import {
  REVIEW_TX_CHECKBOX_FORM_SCHEMA,
  type ReviewTxCheckboxFormValues,
} from "@/constants/forms/withdraw";
import { WITHDRAWAL_VIEW } from "@/constants/withdraw";
const { ADDRESS_INPUT, TX_STATUS } = WITHDRAWAL_VIEW;

// Types
import type { Address } from "viem";

type ReviewTxViewProps = {
  withdrawAmount: number;
  recipient: Address;
  setView: (view: WITHDRAWAL_VIEW) => void;
  setJobId: (jobId: string) => void;
};

export const ReviewTxView = ({
  withdrawAmount,
  recipient,
  setView,
  setJobId,
}: ReviewTxViewProps) => {
  const form = useForm<ReviewTxCheckboxFormValues>({
    resolver: zodResolver(REVIEW_TX_CHECKBOX_FORM_SCHEMA),
    defaultValues: { txReviewed: false },
  });

  const { control, formState, handleSubmit } = form;

  const chainId = getChainIdForEnv();
  const { userId, jwt } = useUser();
  const { isEmbeddedWallet, signingFunction } = useSigningFunction();

  const [isSigning, setIsSigning] = useState(false);
  const [isError, setIsError] = useState(false);

  const onSubmit = async () => {
    setIsError(false);

    try {
      if (!userId) throw new Error("No user address found");

      const { domain, types, primaryType, message } =
        constructAuthorizedUsdcTransferArgs({
          from: userId,
          to: recipient,
          value: withdrawAmount,
        });

      // Get signature
      setIsSigning(true);
      const res = await signingFunction({
        domain,
        types,
        primaryType,
        message,
      });

      const signature = res;

      const jobId = await withdrawUsdc(message, signature, chainId, jwt);

      setJobId(jobId);
      setView(TX_STATUS);
    } catch (error) {
      if (detectRejectedTx(error as Error)) return;
      setIsError(true);
      console.error("Withdrawal error:", error);
      setContext("USDC withdrawal details", {
        userId,
        isEmbeddedWallet,
        withdrawAmount,
        recipient,
      });
      captureException(error);
    } finally {
      setIsSigning(false);
    }
  };

  return (
    <>
      <CredenzaBody className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 rounded-lg bg-popover px-4 py-3">
          <div className="flex items-center justify-between">
            <Text variant="textSmall">Withdrawal amount</Text>
            <Text variant="textSmall">
              {/* substring(1) removes the $ */}
              {formatUsd(withdrawAmount).substring(1)} USDC
            </Text>
          </div>
          <div className="flex items-center justify-between">
            <Text variant="textSmall">Recipient address</Text>
            <Link
              href={getBasescanUrlForAddress(recipient)}
              target="_blank"
              className={cn(
                "underline hover:text-primary-hover",
                textVariants({ variant: "textSmall" }),
              )}
            >
              {truncateAddress(recipient)}
            </Link>
          </div>
        </div>
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormField
              control={control}
              name="txReviewed"
              render={({ field }) => (
                <FormItem
                  aria-required
                  className="flex items-start gap-4 space-y-0"
                >
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="mt-1"
                    />
                  </FormControl>
                  <FormLabel
                    className={cn(
                      textVariants({ variant: "textSmall" }),
                      "!font-medium !leading-1.4",
                    )}
                  >
                    I take full responsibility for the accuracy of transfer
                    details. I understand transfers are final and can&apos;t be
                    reversed.
                  </FormLabel>
                </FormItem>
              )}
            />
          </form>
        </Form>
        {isError && (
          <CustomError
            error="There was an issue withdrawing your funds, please refresh and try again"
            className="-mt-3"
          />
        )}
      </CredenzaBody>
      <CredenzaFooter className="flex gap-2">
        <Button variant="secondary" onClick={() => setView(ADDRESS_INPUT)}>
          Go back
        </Button>
        <Button
          onClick={handleSubmit(onSubmit)}
          disabled={!formState.isValid || isSigning}
        >
          {isSigning ? "Sending..." : "Send"}
        </Button>
      </CredenzaFooter>
    </>
  );
};
