"use client";

// Components
import {
  EditButton,
  // PositionButton,
  BlurButton,
  ColorButton,
  SaveButton,
  ResetButton,
  CloseButton,
} from "./CustomizationButtons";
import { ColorPicker } from "./ColorPicker";

// Hooks
import { usePalette } from "@/store/PaletteContext";
import { usePathname } from "next/navigation";
import { useUser } from "@/store/UserContext";
import { useState, useEffect } from "react";

// Actions
import { updateReleaseTheme } from "@/actions/releases";

// Utils
import {
  generateThemePalette,
  getDefaultPaletteFromTailwind,
  setBlurCssVar,
} from "@/utils/color";
import { trackClientEvent } from "@/utils/events/client";
import { toast } from "sonner";

// Constants
import {
  CUSTOM_RELEASE_COLOR_PICKED,
  CUSTOMIZE_RELEASE_BG_BLUR_BUTTON_CLICKED,
  CUSTOMIZE_RELEASE_CLOSE_BUTTON_CLICKED,
  CUSTOMIZE_RELEASE_COLOR_PICKER_BUTTON_CLICKED,
  CUSTOMIZE_RELEASE_EDIT_BUTTON_CLICKED,
  CUSTOMIZE_RELEASE_RESET_BUTTON_CLICKED,
  CUSTOMIZE_RELEASE_SAVE_BUTTON_CLICKED,
  RELEASE_PAGE,
} from "@/constants/mixpanel";

// Types
import { BLUR_AMOUNT, type HexColor, type ReleaseTheme } from "@/types/color";
import type { UUID } from "@/types/misc";

enum EDIT_MODE {
  POSITION = "position",
  COLOR = "color",
  UNSELECTED = "unselected",
}

type CustomizationPanelProps = {
  releaseId: UUID;
  theme?: ReleaseTheme;
  isSavingTheme: boolean;
  setIsSavingTheme: (isSaving: boolean) => void;
  onColorPickerActiveChange?: (active: boolean) => void;
};

export const CustomizationPanel = ({
  releaseId,
  theme,
  isSavingTheme,
  setIsSavingTheme,
  onColorPickerActiveChange,
}: CustomizationPanelProps) => {
  const { palette, setPalette } = usePalette();
  const { jwt } = useUser();
  const pathname = usePathname();

  const [isEditing, setIsEditing] = useState(false);
  const [editMode, setEditMode] = useState<EDIT_MODE>(EDIT_MODE.UNSELECTED);
  const [blurAmount, setBlurAmount] = useState(
    theme?.blurAmount ?? BLUR_AMOUNT.FULL,
  );
  const [selectedColor, setSelectedColor] = useState<HexColor | undefined>(
    theme?.backgroundColor ?? palette.background.DEFAULT,
  );

  // Notify parent when color picker becomes active/inactive
  useEffect(() => {
    onColorPickerActiveChange?.(editMode === EDIT_MODE.COLOR);
  }, [editMode, onColorPickerActiveChange]);

  // const handlePositionClick = () =>
  //   setEditMode(
  //     editMode === EDIT_MODE.POSITION
  //       ? EDIT_MODE.UNSELECTED
  //       : EDIT_MODE.POSITION,
  //   );

  // Update CSS var for blur amount and restore on cleanup to avoid leaking styles
  useEffect(() => {
    const root = document.documentElement;

    // Capture the previous inline value *before* we override it. This guarantees
    // that navigating away (or re-mounting) will faithfully restore whatever the
    // page had previously – whether that is an explicit inline value or the
    // default declared in `globals.css`.
    const prevBlur = root.style.getPropertyValue("--hero-artwork-blur");

    root.style.setProperty("--hero-artwork-blur", blurAmount);

    return () => {
      if (prevBlur) {
        root.style.setProperty("--hero-artwork-blur", prevBlur);
      } else {
        // If there was no inline value previously, remove the property so the
        // stylesheet default (or lack thereof) takes effect.
        root.style.removeProperty("--hero-artwork-blur");
      }
    };
  }, [blurAmount]);

  const handleEditClick = () => {
    trackClientEvent(CUSTOMIZE_RELEASE_EDIT_BUTTON_CLICKED, {
      isEditing: !isEditing,
      page: RELEASE_PAGE,
    });
    setIsEditing(!isEditing);
  };

  const handleBlurClick = () => {
    setEditMode(EDIT_MODE.UNSELECTED);
    let newBlurAmount: BLUR_AMOUNT = BLUR_AMOUNT.NONE;
    switch (blurAmount) {
      case BLUR_AMOUNT.NONE:
        newBlurAmount = BLUR_AMOUNT.MEDIUM;
        break;
      case BLUR_AMOUNT.MEDIUM:
        newBlurAmount = BLUR_AMOUNT.FULL;
        break;
      case BLUR_AMOUNT.FULL:
        newBlurAmount = BLUR_AMOUNT.NONE;
        break;
    }
    setBlurAmount(newBlurAmount);
    trackClientEvent(CUSTOMIZE_RELEASE_BG_BLUR_BUTTON_CLICKED, {
      blurAmount: newBlurAmount,
      page: RELEASE_PAGE,
    });
  };

  const handleColorClick = () => {
    const newEditMode =
      editMode === EDIT_MODE.COLOR ? EDIT_MODE.UNSELECTED : EDIT_MODE.COLOR;
    setEditMode(newEditMode);
    trackClientEvent(CUSTOMIZE_RELEASE_COLOR_PICKER_BUTTON_CLICKED, {
      editMode: newEditMode,
      page: RELEASE_PAGE,
    });
  };

  const handleColorPicked = (color: HexColor) => {
    const palette = generateThemePalette(color);
    setPalette(palette);
    setSelectedColor(color);
    setEditMode(EDIT_MODE.UNSELECTED);
    trackClientEvent(CUSTOM_RELEASE_COLOR_PICKED, {
      color,
      page: RELEASE_PAGE,
    });
  };

  const handleXClick = () => {
    setSelectedColor(theme?.backgroundColor);
    setPalette(generateThemePalette(theme?.backgroundColor));
    setBlurAmount(theme?.blurAmount ?? BLUR_AMOUNT.FULL);
    setBlurCssVar(theme?.blurAmount ?? BLUR_AMOUNT.FULL);
    setEditMode(EDIT_MODE.UNSELECTED);
    setIsEditing(false);
    trackClientEvent(CUSTOMIZE_RELEASE_CLOSE_BUTTON_CLICKED, {
      page: RELEASE_PAGE,
    });
  };

  const handleReset = () => {
    const defaultPalette = getDefaultPaletteFromTailwind();
    setPalette(defaultPalette);
    setSelectedColor(defaultPalette.background.DEFAULT);
    setBlurAmount(BLUR_AMOUNT.FULL);
    setEditMode(EDIT_MODE.UNSELECTED);
    trackClientEvent(CUSTOMIZE_RELEASE_RESET_BUTTON_CLICKED, {
      page: RELEASE_PAGE,
    });
  };

  const handleSave = async () => {
    setIsSavingTheme(true);
    const backgroundColor = selectedColor ?? palette.background.DEFAULT;

    trackClientEvent(CUSTOMIZE_RELEASE_SAVE_BUTTON_CLICKED, {
      backgroundColor,
      blurAmount,
      page: RELEASE_PAGE,
    });

    const updatePromise = updateReleaseTheme(
      { backgroundColor, blurAmount },
      releaseId,
      pathname,
      jwt,
    ).then(({ success, error }) => {
      if (!success) throw new Error(error);
    });

    toast.promise(updatePromise, {
      loading: "Updating theme",
      success: "Theme updated",
      error: (err) => err.message,
    });

    try {
      await updatePromise;
    } finally {
      setEditMode(EDIT_MODE.UNSELECTED);
      setIsEditing(false);
      setIsSavingTheme(false);
    }
  };

  return (
    <>
      <div className="absolute right-4 top-4 z-10 hidden select-none gap-2 text-[var(--palette-secondary-foreground)] sm:flex">
        {isEditing ? (
          <>
            {/* <PositionButton
              selected={editMode === EDIT_MODE.POSITION}
              onClick={handlePositionClick}
            /> */}
            <BlurButton
              blurAmount={blurAmount}
              disabled={isSavingTheme}
              onClick={handleBlurClick}
            />
            <ColorButton
              selected={editMode === EDIT_MODE.COLOR}
              disabled={isSavingTheme}
              onClick={handleColorClick}
            />
            <div className="flex flex-col gap-2">
              <SaveButton disabled={isSavingTheme} onClick={handleSave} />
              <ResetButton disabled={isSavingTheme} onClick={handleReset} />
              <CloseButton disabled={isSavingTheme} onClick={handleXClick} />
            </div>
          </>
        ) : (
          <EditButton onClick={handleEditClick} />
        )}
      </div>
      <ColorPicker
        active={editMode === EDIT_MODE.COLOR}
        onColorPicked={handleColorPicked}
        onClose={() => setEditMode(EDIT_MODE.UNSELECTED)}
      />
    </>
  );
};
