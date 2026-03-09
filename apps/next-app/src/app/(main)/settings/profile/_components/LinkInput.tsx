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
import {
  formatLinkType,
  getIconForLinkType,
  getLinkPlaceholder,
} from "@/utils/links";

// Types
import type { ProfileSettingsFormValues } from "@/constants/forms/settings";
import type { ProfileLink } from "@/types/users";
import type { Control } from "react-hook-form";

interface LinkInputProps {
  control: Control<ProfileSettingsFormValues>;
  type: ProfileLink;
  disabled: boolean;
}

export const LinkInput = ({ control, disabled, type }: LinkInputProps) => {
  const iconSrc = getIconForLinkType(type);
  const formattedType = formatLinkType(type);
  const placeholder = getLinkPlaceholder(type);
  return (
    <FormField
      control={control}
      name={`links.${type}`}
      render={({ field }) => (
        <FormItem aria-required>
          <div className="flex items-start gap-4 sm:gap-2">
            <FormLabel className="flex h-12 items-center gap-2 sm:min-w-[130px]">
              <Image
                src={iconSrc}
                width={24}
                height={24}
                alt={type}
                draggable={false}
              />
              <span className="hidden sm:block">{formattedType}</span>
            </FormLabel>
            <div className="flex w-full flex-col gap-2">
              <FormControl>
                <Input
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
