// Components
import { FormField, FormItem, FormControl } from "@/components/ui/Form";
import {
  EmailSelector,
  EmailSelectorInput,
  EmailSelectorTrigger,
  EmailSelectorContent,
  EmailSelectorList,
} from "./EmailSelectorInput";

// Hooks
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useEmailAccountInput } from "@/hooks/useEmailAccountInput";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { RootSplitFieldName } from "@/types/form";
import type { Address } from "viem";

type SplitEmailInputProps = {
  userId: Address;
  fieldName: `${RootSplitFieldName}.email`;
  isEmailTakenField: `${RootSplitFieldName}.isEmailTaken`;
  currentValue: string;
  disabled: boolean;
  setShowEmailInput: (value: boolean) => void;
  setSelectedEmail: (value: boolean) => void;
};

export const SplitEmailInput = ({
  userId,
  fieldName,
  isEmailTakenField,
  currentValue,
  disabled,
  setShowEmailInput,
  setSelectedEmail,
}: SplitEmailInputProps) => {
  const {
    control,
    formState: { isSubmitted },
    setValue,
    trigger,
  } = useFormContext<UploadFormValues>();

  const [inputValue, setInputValue] = useState(currentValue);

  const {
    canSelect,
    loadingEmailResult,
    newArtistWithSameEmail,
    isEmailTaken,
    emailUserResult,
    emailError: emailQueryError,
  } = useEmailAccountInput({ inputValue, userId });

  useEffect(() => {
    setValue(isEmailTakenField, isEmailTaken);
    if (isSubmitted) trigger(isEmailTakenField);
  }, [isEmailTaken, isEmailTakenField, isSubmitted, trigger, setValue]);

  return (
    <FormField
      name={fieldName}
      control={control}
      render={({ field }) => (
        <FormItem aria-required>
          <FormControl>
            <EmailSelector
              {...field}
              userId={userId}
              value={field.value || currentValue}
              onValueChange={(value) => field.onChange(value)}
              inputValue={inputValue}
              setInputValue={setInputValue}
              setShowEmailInput={setShowEmailInput}
              setSelectedEmail={setSelectedEmail}
              className="w-40"
              loading={loadingEmailResult}
              error={!!emailQueryError}
              matchingUser={!!emailUserResult || newArtistWithSameEmail}
              canSelect={canSelect}
            >
              <EmailSelectorTrigger>
                <EmailSelectorInput placeholder="Email" disabled={disabled} />
              </EmailSelectorTrigger>
              <EmailSelectorContent>
                <EmailSelectorList />
              </EmailSelectorContent>
            </EmailSelector>
          </FormControl>
        </FormItem>
      )}
    />
  );
};
