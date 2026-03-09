// Components
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/Form";
import { Spinner } from "@/components/ui/Spinner";
import { Check } from "@/components/icons/misc/Check";
import { Input } from "@/components/ui/Input";
import { X } from "lucide-react";

// Types
import type { Control, FieldValues, Path } from "react-hook-form";

type RecordUrlInputProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  placeholder?: string;
  disabled: boolean;
  loadingItem: boolean;
  invalidUrl: boolean;
  foundItem: boolean;
};

export const RecordUrlInput = <T extends FieldValues>({
  control,
  name,
  placeholder = "Paste record URL",
  disabled,
  loadingItem,
  invalidUrl,
  foundItem,
}: RecordUrlInputProps<T>) => {
  const renderEndAdornment = () => {
    if (loadingItem) return <Spinner size="xs" />;
    if (invalidUrl) return <X size="xs" color="red" className="w-fit" />;
    if (foundItem)
      return (
        <Check title="Valid URL" size={20} color="var(--palette-success)" />
      );
  };
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex-grow">
          <FormControl>
            <Input
              {...field}
              endAdornment={renderEndAdornment()}
              placeholder={placeholder}
              disabled={disabled}
              autoComplete="off"
              autoFocus={true}
            />
          </FormControl>
          {field.value && <FormMessage />}
        </FormItem>
      )}
    />
  );
};
