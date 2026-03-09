// Components
import { FormField, FormItem, FormControl } from "@/components/ui/Form";
import { Input } from "@/components/ui/Input";

// Hooks
import { useController, useFormContext } from "react-hook-form";

// Utils
import { isValidPercentageInput } from "@/utils/forms";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { RootSplitFieldName } from "@/types/form";

type SplitPercantageInputProps = {
  fieldName: `${RootSplitFieldName}.percentage`;
  disabled: boolean;
};

export const SplitPercentageInput = ({
  fieldName,
  disabled,
}: SplitPercantageInputProps) => {
  const {
    control,
    trigger,
    formState: { isSubmitted },
  } = useFormContext<UploadFormValues>();
  const { field } = useController({ name: fieldName, control });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    // Remove any % signs from the input before validation and storage
    const cleanValue = value.replace(/%/g, "");

    if (isValidPercentageInput(cleanValue)) {
      field.onChange(cleanValue);
      // Trigger validation for the entire form to check total allocation
      if (isSubmitted) {
        trigger();
      }
    }
  };

  return (
    <FormField
      name={fieldName}
      control={control}
      render={({ field }) => (
        <FormItem aria-required>
          <FormControl>
            <div className="mr-1 flex w-19 items-center justify-end">
              <Input
                {...field}
                onChange={handleChange}
                placeholder="0"
                autoComplete="off"
                value={field.value}
                disabled={disabled}
                className="text-md mr-1 w-14 min-w-0 border-none bg-transparent px-0 text-right focus-visible:ring-0"
              />
              <span className="w-3 font-semibold text-muted-foreground">%</span>
            </div>
          </FormControl>
        </FormItem>
      )}
    />
  );
};
