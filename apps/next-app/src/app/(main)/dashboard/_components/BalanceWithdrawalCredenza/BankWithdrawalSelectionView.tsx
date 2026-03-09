// Components
import {
  CredenzaBody,
  CredenzaDescription,
  CredenzaFooter,
} from "@/components/ui/Credenza";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";

// Constants
import { WITHDRAWAL_VIEW } from "@/constants/withdraw";
const { COINFLOW, EXCHANGE_WITHDRAWAL } = WITHDRAWAL_VIEW;

type BankWithdrawalSelectionViewProps = {
  setView: (view: WITHDRAWAL_VIEW) => void;
};

export const BankWithdrawalSelectionView = ({
  setView,
}: BankWithdrawalSelectionViewProps) => {
  return (
    <>
      <CredenzaBody className="flex w-full flex-col items-center justify-center gap-6">
        <Image
          src="/assets/icons/misc/bank.svg"
          alt="bank"
          width={60}
          height={60}
          className="mt-4"
        />
        <CredenzaDescription>
          Artists in{" "}
          <Link
            href="https://docs.coinflow.cash/docs/available-countries-1"
            className="underline hover:text-primary-hover"
          >
            supported countries
          </Link>{" "}
          can withdraw earnings directly to their bank or debit card after a
          brief verification process.{" "}
          <Link
            href="https://www.notion.so/catalogworks/Catalog-FAQ-85221f0627554870a73f2b0e711ee69b?pvs=4#2d9c0cf9d8f648619eb0114c97d07ec8"
            className="underline hover:text-primary-hover"
          >
            Learn more
          </Link>
          .
        </CredenzaDescription>
      </CredenzaBody>
      <CredenzaFooter className="flex !flex-col items-center gap-4">
        <Button onClick={() => setView(COINFLOW)}>Withdraw to bank/card</Button>
        <Button
          variant="textUnderlineSecondary"
          onClick={() => setView(EXCHANGE_WITHDRAWAL)}
        >
          Withdraw to exchange
        </Button>
      </CredenzaFooter>
    </>
  );
};
