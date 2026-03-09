"use client";

// Components
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/tailwind";
import { AdjustPosition } from "@/components/icons/customization/AdjustPosition";
import { BlurMedium } from "@/components/icons/customization/BlurMedium";
import { BlurNone } from "@/components/icons/customization/BlurNone";
import { BlurFull } from "@/components/icons/customization/BlurFull";
import { Dropper } from "@/components/icons/customization/Dropper";
import { Reset } from "@/components/icons/misc/Reset";
import { Check } from "@/components/icons/misc/Check";
import { Edit } from "@/components/icons/misc/Edit";
import { X } from "@/components/icons/misc/X";

// Types
import { BLUR_AMOUNT } from "@/types/color";

type CustomizationButtonProps = {
  children: React.ReactNode;
  selected?: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
};

const CustomizationButton = ({
  children,
  selected = false,
  disabled,
  onClick,
  className,
}: CustomizationButtonProps) => (
  <Button
    variant="icon"
    size="iconSmall"
    disabled={disabled}
    onClick={onClick}
    data-customization-button
    className={cn(
      "border border-[var(--palette-border)]",
      selected && "bg-[var(--palette-muted)]",
      className,
    )}
  >
    {children}
  </Button>
);

type BaseButtonProps = {
  selected?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

export const ColorButton = ({
  selected,
  disabled,
  onClick,
}: BaseButtonProps) => (
  <CustomizationButton
    selected={selected}
    disabled={disabled}
    onClick={onClick}
  >
    <Dropper title="Select page color" size={20} />
  </CustomizationButton>
);

export const PositionButton = ({
  selected,
  disabled,
  onClick,
}: BaseButtonProps) => (
  <CustomizationButton
    selected={selected}
    disabled={disabled}
    onClick={onClick}
  >
    <AdjustPosition title="Adjust background image position" size={20} />
  </CustomizationButton>
);

const getBlurIcon = (blurAmount: BLUR_AMOUNT) => {
  switch (blurAmount) {
    case BLUR_AMOUNT.NONE:
      return <BlurNone size={20} />;
    case BLUR_AMOUNT.MEDIUM:
      return <BlurMedium size={20} />;
    case BLUR_AMOUNT.FULL:
      return <BlurFull size={20} />;
  }
};

export const BlurButton = ({
  blurAmount,
  selected,
  disabled,
  onClick,
}: BaseButtonProps & { blurAmount: BLUR_AMOUNT }) => (
  <CustomizationButton
    selected={selected}
    disabled={disabled}
    onClick={onClick}
  >
    {getBlurIcon(blurAmount)}
  </CustomizationButton>
);

export const SaveButton = ({
  selected,
  disabled,
  onClick,
}: BaseButtonProps) => (
  <CustomizationButton
    selected={selected}
    disabled={disabled}
    onClick={onClick}
    className="bg-[var(--palette-primary)] hover:bg-[var(--palette-primary-hover)]"
  >
    <Check
      title="Save changes"
      size={20}
      color="var(--palette-primary-foreground)"
    />
  </CustomizationButton>
);

export const ResetButton = ({
  selected,
  disabled,
  onClick,
}: BaseButtonProps) => (
  <CustomizationButton
    selected={selected}
    disabled={disabled}
    onClick={onClick}
  >
    <Reset title="Reset changes" size={20} />
  </CustomizationButton>
);

export const CloseButton = ({
  selected,
  disabled,
  onClick,
}: BaseButtonProps) => (
  <CustomizationButton
    selected={selected}
    disabled={disabled}
    onClick={onClick}
  >
    <X title="Discard changes" size={20} />
  </CustomizationButton>
);

export const EditButton = ({
  selected,
  disabled,
  onClick,
}: BaseButtonProps) => (
  <CustomizationButton
    selected={selected}
    disabled={disabled}
    onClick={onClick}
  >
    <Edit title="Customize release page" size={18} />
  </CustomizationButton>
);
