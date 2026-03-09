// Components
import { RemoveArtworkButton } from "./RemoveArtworkButton";
import Image from "next/image";

interface ArtworkPreviewProps {
  disabled: boolean;
  imagePreview: string;
  resetImagePreview: () => void;
}

export const ArtworkPreview = ({
  disabled,
  imagePreview,
  resetImagePreview,
}: ArtworkPreviewProps) => {
  return (
    <div className="relative aspect-square w-full max-w-[442px]">
      <Image
        src={imagePreview}
        alt="Release artwork preview"
        className="select-none rounded-xl object-cover"
        draggable="false"
        fill
      />
      <RemoveArtworkButton
        disabled={disabled}
        resetImagePreview={resetImagePreview}
      />
    </div>
  );
};
