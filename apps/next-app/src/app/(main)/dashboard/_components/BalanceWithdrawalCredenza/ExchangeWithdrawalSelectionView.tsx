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
const { BANK_WITHDRAWAL, ADDRESS_INPUT } = WITHDRAWAL_VIEW;

type ExchangeWithdrawalSelectionViewProps = {
  setView: (view: WITHDRAWAL_VIEW) => void;
};

export const ExchangeWithdrawalSelectionView = ({
  setView,
}: ExchangeWithdrawalSelectionViewProps) => {
  return (
    <>
      <CredenzaBody className="flex w-full flex-col items-center justify-center gap-6">
        <Image
          src="/assets/icons/misc/send.svg"
          alt="bank"
          width={60}
          height={60}
          className="mt-4"
        />
        <CredenzaDescription>
          Artists in other locales can send earnings to their bank account
          through an exchange of their choice (e.g.{" "}
          <Link
            href="https://www.coinbase.com/"
            className="underline hover:text-primary-hover"
            target="_blank"
          >
            Coinbase
          </Link>
          ).&nbsp;
          <Link
            href="https://www.notion.so/catalogworks/Catalog-FAQ-85221f0627554870a73f2b0e711ee69b?pvs=4#d9fa64d1343e432c946b87df1d9a3fc2"
            className="underline hover:text-primary-hover"
          >
            Learn more
          </Link>
          .
        </CredenzaDescription>
      </CredenzaBody>
      <CredenzaFooter className="flex !flex-col items-center gap-4">
        <Button onClick={() => setView(ADDRESS_INPUT)}>
          Withdraw to exchange
        </Button>
        <Button
          variant="textUnderlineSecondary"
          onClick={() => setView(BANK_WITHDRAWAL)}
        >
          Withdraw to bank/card
        </Button>
      </CredenzaFooter>
    </>
  );
};
