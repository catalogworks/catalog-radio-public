// Components
import { Text } from "@/components/ui/Typography";
import {
  Credenza,
  CredenzaBody,
  CredenzaFooter,
  CredenzaContent,
  CredenzaDescription,
  CredenzaHeader,
  CredenzaTitle,
} from "@/components/ui/Credenza";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

// Hooks
import { useCallback, useEffect } from "react";
import { useUser } from "@/store/UserContext";

// Utils
import { updateUserViewedWithdrawDialog } from "@/actions/users";

const countries = [
  "\uD83C\uDDFA\uD83C\uDDF8 United States",
  "\uD83C\uDDE7\uD83C\uDDF7 Brazil",
  "\uD83C\uDDEA\uD83C\uDDFA EU",
  "\uD83C\uDDEC\uD83C\uDDE7 United Kingdom",
];

export const WithdrawInfoDialog = ({ onClose }: { onClose: () => void }) => {
  const { userId, jwt } = useUser();

  useEffect(() => {
    if (userId && jwt) {
      updateUserViewedWithdrawDialog(userId, true, jwt);
    }
  }, [userId, jwt]);

  const handleConfirm = useCallback(async () => {
    onClose();
  }, [onClose]);

  return (
    <Credenza open={true}>
      <CredenzaContent showCloseIcon={false} className="w-[400px] ">
        <CredenzaHeader>
          <CredenzaTitle className="text-center">
            <Text variant="textEmphasis">Withdrawing on Catalog</Text>
          </CredenzaTitle>
        </CredenzaHeader>
        <CredenzaBody className="flex flex-col items-center gap-5">
          <CredenzaDescription asChild>
            <div className="gap-7 flex flex-col">
              <Text variant="text" className="text-foreground text-center">
                We currently support direct bank withdrawals for artists and
                labels with accounts in:
              </Text>
              <div className="flex w-[300px] mx-auto flex-wrap gap-2 justify-center">
                {countries.map((country) => (
                  <div
                    key={country}
                    className="font-bold px-4 py-3 rounded-full bg-card"
                  >
                    {country}
                  </div>
                ))}
              </div>
              <Text variant="text" className="text-center">
                If you don’t have an account in one of these regions, you can
                withdraw to a wallet, exchange, or digital bank.{" "}
                <Link
                  className="underline"
                  target="_blank"
                  href="https://docs.coinflow.cash/docs/available-countries-withdraw-1"
                >
                  View all supported countries.
                </Link>
              </Text>
            </div>
          </CredenzaDescription>
        </CredenzaBody>
        <CredenzaFooter className="text-foreground mt-4">
          <div className="flex flex-col w-full gap-4">
            <Button onClick={handleConfirm}>I understand</Button>
          </div>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
};
