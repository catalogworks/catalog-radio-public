// Components
import { Button } from "@/components/ui/Button";
import Image from "next/image";

interface RemoveArtworkButtonProps {
  disabled: boolean;
  resetImagePreview: () => void;
}
export const RemoveArtworkButton = ({
  disabled,
  resetImagePreview,
}: RemoveArtworkButtonProps) => {
  return (
    <Button
      variant="icon"
      size="iconSmall"
      className="absolute bottom-2 right-2"
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        resetImagePreview();
      }}
    >
      <Image
        src="/assets/icons/misc/trash-white.svg"
        width={14}
        height={14}
        alt="Remove artwork"
        className="select-none"
      />
    </Button>
  );
};
