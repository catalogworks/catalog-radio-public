// Components
import {
  Credenza,
  CredenzaBody,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
} from "@/components/ui/Credenza";
import { Button } from "@/components/ui/Button";
import { LabelSubmitted } from "@/app/(main)/onboard/_components/states/LabelSubmitted";
import { LabelForm } from "@/app/(main)/onboard/_components/states/LabelForm";

// Hooks
import { useState } from "react";

export const LabelRequestAccessCredenza = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  return (
    <Credenza>
      <CredenzaTrigger asChild>
        <Button variant="secondary">Request access</Button>
      </CredenzaTrigger>
      {/* 425px allows the description to fit on one line for dialogs */}
      <CredenzaContent className="max-xs:pb-5 sm:w-[425px]">
        <CredenzaHeader>
          <CredenzaTitle>Request label access</CredenzaTitle>
        </CredenzaHeader>
        <CredenzaBody className="max-sm:pb-4">
          {isSubmitted ? (
            <LabelSubmitted isInCredenza />
          ) : (
            <LabelForm setIsSubmitted={setIsSubmitted} />
          )}
        </CredenzaBody>
      </CredenzaContent>
    </Credenza>
  );
};
