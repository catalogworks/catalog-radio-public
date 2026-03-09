// Components
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/Form";
import { Input } from "@/components/ui/Input";
import Image from "next/image";

// Utils
import { getIconForLinkType, getLinkPlaceholder } from "@/utils/links";

// Types
import type { SignupFormValues } from "@/constants/forms/signup";
import type { ProfileLink } from "@/types/users";
import type { Control } from "react-hook-form";

interface LinkInputProps {
  control: Control<SignupFormValues>;
  type: ProfileLink;
  disabled: boolean;
}

export const LinkInput = ({ control, disabled, type }: LinkInputProps) => {
  const iconSrc = getIconForLinkType(type);
  const placeholder = getLinkPlaceholder(type);
  return (
    <FormField
      control={control}
      name={`links.${type}`}
      render={({ field }) => (
        <FormItem aria-required>
          <div className="flex items-start gap-4">
            <FormLabel className="flex h-12 items-center">
              <Image
                src={iconSrc}
                width={24}
                height={24}
                alt={type}
                draggable={false}
              />
            </FormLabel>
            <div className="flex w-full flex-col gap-2">
              <FormControl>
                <Input
                  className="border-input-brighter bg-transparent"
                  placeholder={placeholder}
                  disabled={disabled}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </div>
          </div>
        </FormItem>
      )}
    />
  );
};

LinkInput.displayName = "LinkInput";
