// Components
import { FormLabel } from "@/components/ui/Form";
import { LinkInput } from "./LinkInput";

// Types
import type { ProfileSettingsFormValues } from "@/constants/forms/settings";
import type { Control } from "react-hook-form";
import { ProfileLink } from "@/types/users";

interface LinkInputsProps {
  control: Control<ProfileSettingsFormValues>;
  disabled: boolean;
}

export const LinkInputs = ({ control, disabled }: LinkInputsProps) => {
  return (
    <div className="flex flex-col gap-y-3">
      <FormLabel className="pt-2">Links</FormLabel>
      {Object.values(ProfileLink).map((type) => (
        <LinkInput
          key={type}
          type={type}
          control={control}
          disabled={disabled}
        />
      ))}
    </div>
  );
};
