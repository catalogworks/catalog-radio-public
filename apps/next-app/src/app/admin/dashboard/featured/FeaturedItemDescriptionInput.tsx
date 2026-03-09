// Components
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/Form";
import { Input } from "@/components/ui/Input";

// Types
import type { FeaturedItemFormValues } from "@/constants/forms/admin";
import type { Control } from "react-hook-form";

type FeaturedItemDescriptionInputProps = {
  control: Control<FeaturedItemFormValues>;
  disabled: boolean;
};

export const FeaturedItemDescriptionInput = ({
  control,
  disabled,
}: FeaturedItemDescriptionInputProps) => {
  return (
    <FormField
      control={control}
      name="description"
      render={({ field }) => (
        <FormItem className="flex-grow">
          <FormControl>
            <Input
              {...field}
              placeholder="Enter a description for this featured item"
              disabled={disabled}
              autoComplete="off"
            />
          </FormControl>
          {field.value && <FormMessage />}
        </FormItem>
      )}
    />
  );
};
