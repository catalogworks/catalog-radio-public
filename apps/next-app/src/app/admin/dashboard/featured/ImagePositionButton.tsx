// Components
import { Button } from "@/components/ui/Button";
import Image from "next/image";

type ImagePositionButtonProps = {
  active: boolean;
  disabled: boolean;
  position: string;
  onClick: () => void;
};

export const ImagePositionButton = ({
  active,
  disabled,
  position,
  onClick,
}: ImagePositionButtonProps) => {
  return (
    <Button
      type="button"
      onClick={onClick}
      variant={active ? "iconOutline" : "iconOutlineSecondary"}
      disabled={disabled}
      className="w-fit p-3"
    >
      <Image
        src={`/assets/icons/misc/align-${position}.svg`}
        alt={`Position ${position}`}
        width={20}
        height={20}
      />
    </Button>
  );
};
