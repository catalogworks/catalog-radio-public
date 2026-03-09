"use client";

// Components
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AddImage } from "@/components/icons/misc/AddImage";

// Constants
import { SUPPORTED_HEADER_IMAGE_FORMATS_STRING } from "@/constants/forms/upload/upload";

type EditBackgroundImageProps = {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handleImageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleClick: () => void;
};

export const EditBackgroundImage = ({
  fileInputRef,
  handleImageChange,
  handleClick,
}: EditBackgroundImageProps) => (
  <div className="absolute right-15 top-4 z-10 hidden select-none gap-2 sm:flex">
    <Input
      ref={fileInputRef}
      type="file"
      className="hidden"
      onChange={handleImageChange}
      accept={SUPPORTED_HEADER_IMAGE_FORMATS_STRING}
    />
    <Button
      onClick={handleClick}
      variant="icon"
      size="iconSmall"
      className="border border-[var(--palette-border)]"
    >
      <AddImage
        title="Upload release background"
        color="var(--palette-secondary-foreground)"
      />
    </Button>
  </div>
);
