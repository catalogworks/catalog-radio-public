// Components
import { FormMessage } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { X } from "lucide-react";
import { SplitPercentageInput } from "./SplitPercentageInput";
import { SplitRecipientInfo } from "./SplitRecipientInfo";
import { CollaboratorInput } from "./CollaboratorInput";
import { SplitEmailInput } from "./SplitEmailInput";

// Hooks
import { type FieldErrors, useFormContext } from "react-hook-form";
import { useUser } from "@/store/UserContext";
import { useEffect, useState } from "react";

// Utils
import { isEmail } from "@/utils/strings";
import { cn } from "@/utils/tailwind";

// Styles
import {
  SPLITS_TABLE_ROW,
  SPLITS_TABLE_ERROR_ROW,
  REMOVE_BUTTON,
  REMOVE_ICON,
  SPACER_WIDTH,
} from "./styles";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { Split } from "@/constants/forms/upload/splits";
import type { RootArtistsFieldName, RootSplitFieldName } from "@/types/form";
import type { UUID } from "@/types/misc";

const RemoveSplitButton = ({
  uuid,
  removeSplit,
}: { uuid: UUID; removeSplit: (uuid: UUID) => void }) => (
  <Button
    type="button"
    variant="iconGhost"
    size="iconSmall"
    onClick={() => removeSplit(uuid)}
    className={REMOVE_BUTTON}
  >
    <X className={REMOVE_ICON} />
  </Button>
);

type SplitItemProps = {
  split: Split;
  splits: Split[];
  rootFieldName: RootSplitFieldName;
  artistsFieldName: RootArtistsFieldName;
  disabled: boolean;
  trackUuid?: UUID;
  removeSplit: (uuid: UUID) => void;
};

const getInputErrors = (
  section: "tracks" | "release",
  formErrors: FieldErrors<UploadFormValues>,
  splitIndex: number,
  trackIndex?: string,
) => {
  const splitErrors =
    section === "tracks"
      ? formErrors.tracks?.[Number(trackIndex)]?.trackSplits?.[splitIndex]
      : formErrors.releaseSplits?.[splitIndex];

  return {
    // collaboratorInputError can only occur for secondary collaborators added via AddMoreSplitsButton
    collaboratorInputError: splitErrors?.id?.message // checking for an id error
      ? "Recipient can't be empty" // use a custom message instead of the schema's error message
      : undefined,
    percentageError: splitErrors?.percentage?.message,
    emailError: splitErrors?.email?.message,
    isEmailTakenError: splitErrors?.isEmailTaken?.message,
  };
};

export const SplitItem = ({
  split,
  splits,
  disabled,
  rootFieldName,
  artistsFieldName,
  trackUuid,
  removeSplit,
}: SplitItemProps) => {
  const { userId } = useUser();
  const { uuid, id, isNewArtist, email, name } = split;
  const [showEmailInput, setShowEmailInput] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(() => {
    return !isNewArtist || (isNewArtist && isEmail(email || ""));
  });

  // * Extract errors from form context to display directly below each SplitItem
  const {
    formState: { errors },
  } = useFormContext<UploadFormValues>();

  const splitIndex = splits.findIndex((s) => s.uuid === split.uuid);
  const [section, trackIndex] = rootFieldName.split(".");

  const {
    percentageError,
    emailError,
    isEmailTakenError,
    collaboratorInputError,
  } = getInputErrors(
    section as "tracks" | "release",
    errors,
    splitIndex,
    trackIndex,
  );

  useEffect(() => {
    if (!isEmail(email || "")) {
      setShowEmailInput(true);
      setSelectedEmail(false);
    }
  }, [email]);

  const showAvatar = !isNewArtist || (isNewArtist && selectedEmail);
  const isCreator = userId === id;
  const showRemoveButton = !isCreator;
  const showCollaboratorInput = showRemoveButton && !name;

  if (showCollaboratorInput) {
    return (
      <div className={cn("w-full", percentageError && "mb-2")}>
        <div className={SPLITS_TABLE_ROW}>
          <div className="flex items-center">
            <CollaboratorInput
              rootArtistsFieldName={artistsFieldName}
              fieldName={rootFieldName}
              disabled={disabled}
              splits={splits}
              trackUuid={trackUuid}
            />
          </div>

          <div className="flex items-center justify-end">
            <SplitPercentageInput
              fieldName={`${rootFieldName}.percentage`}
              disabled={disabled}
            />
          </div>

          {/* X Button or empty spacer for alignment */}
          {showRemoveButton ? (
            <RemoveSplitButton uuid={uuid} removeSplit={removeSplit} />
          ) : (
            <div className={SPACER_WIDTH} />
          )}
        </div>
        {/* ERRORS */}
        {(collaboratorInputError || percentageError) && (
          <div className={SPLITS_TABLE_ERROR_ROW}>
            <div>
              {collaboratorInputError && (
                <FormMessage>{collaboratorInputError}</FormMessage>
              )}
            </div>
            <div className="flex justify-end whitespace-nowrap">
              {percentageError && <FormMessage>{percentageError}</FormMessage>}
            </div>
            <div />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn("w-full", percentageError || emailError ? "mb-2" : "")}>
      <div className={SPLITS_TABLE_ROW}>
        <div className="flex min-w-0 flex-nowrap items-center">
          {/* Name container with fixed width when email is present */}
          <div
            className={cn(
              isNewArtist && showEmailInput
                ? "w-36 overflow-hidden"
                : "flex-grow min-w-0",
            )}
          >
            <SplitRecipientInfo
              key={uuid}
              splitRecipient={split}
              showAvatar={showAvatar}
            />
          </div>
          {isNewArtist && showEmailInput && (
            <div className="ml-3 flex-shrink-0">
              <SplitEmailInput
                userId={id}
                fieldName={`${rootFieldName}.email`}
                isEmailTakenField={`${rootFieldName}.isEmailTaken`}
                currentValue={email || ""}
                disabled={disabled}
                setShowEmailInput={setShowEmailInput}
                setSelectedEmail={setSelectedEmail}
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-end">
          <SplitPercentageInput
            fieldName={`${rootFieldName}.percentage`}
            disabled={disabled}
          />
        </div>

        {/* X Button or empty spacer for alignment */}
        {showRemoveButton ? (
          <RemoveSplitButton uuid={uuid} removeSplit={removeSplit} />
        ) : (
          <div className={SPACER_WIDTH} />
        )}
      </div>
      {/* ERRORS */}
      {(emailError || isEmailTakenError || percentageError) && (
        <div className={SPLITS_TABLE_ERROR_ROW}>
          <div>
            {emailError && <FormMessage>{emailError}</FormMessage>}
            {isEmailTakenError && (
              <FormMessage>{isEmailTakenError}</FormMessage>
            )}
          </div>
          <div className="flex justify-end whitespace-nowrap">
            {percentageError && <FormMessage>{percentageError}</FormMessage>}
          </div>
          <div />
        </div>
      )}
    </div>
  );
};
