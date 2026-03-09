// Hooks
import { useEffect, useState, useRef } from "react";

// -----------------------------------------------------------------------------
// Cursor asset
// -----------------------------------------------------------------------------
// Hoist the encoded SVG data URI at module scope so we do the fairly expensive
// encodeURIComponent *once* instead of on every ColorPicker render (which can
// happen dozens of times per second while the user moves the mouse).

const DROPPER_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M15.2886 1.77125C14.855 1.9191 14.5122 2.19384 13.5275 3.18278L12.637 4.0772L12.4188 3.881C12.2987 3.7731 12.0861 3.62861 11.9461 3.55987C11.7191 3.4484 11.6437 3.43495 11.2448 3.43495C10.8531 3.43495 10.7662 3.44979 10.5415 3.55509C10.214 3.70857 9.88883 4.03403 9.72275 4.37451C9.60686 4.61206 9.59233 4.6888 9.59175 5.06628C9.59117 5.45003 9.60449 5.51881 9.73012 5.78139C9.80659 5.94117 9.95203 6.16505 10.0533 6.27888L10.2374 6.48586L6.65262 10.0941C4.68098 12.0786 3.00978 13.7812 2.93885 13.8776C2.72865 14.1635 2.58366 14.6395 2.56798 15.0952L2.55434 15.4926L2.27161 15.788C1.88728 16.1896 1.80438 16.3184 1.72107 16.6435C1.50971 17.4686 2.09565 18.2696 2.95404 18.3291C3.4038 18.3604 3.68479 18.2345 4.13924 17.7982L4.50551 17.4466L4.83594 17.4455C5.24936 17.4441 5.47135 17.3935 5.85058 17.2141C6.12907 17.0824 6.40242 16.8205 9.8222 13.4089L13.4947 9.74527L13.7106 9.93723C13.8293 10.0428 14.0572 10.1918 14.217 10.2682C14.4767 10.3925 14.5501 10.4071 14.9097 10.4058C15.2693 10.4046 15.3432 10.3893 15.6065 10.2618C15.9616 10.0897 16.2757 9.7703 16.4429 9.41136C16.544 9.1945 16.5621 9.09488 16.5625 8.75355C16.5629 8.39519 16.5478 8.31962 16.4242 8.06079C16.3479 7.90101 16.1996 7.67387 16.0948 7.55602L15.9043 7.34171L16.9051 6.32693C17.9851 5.23188 18.1294 5.03536 18.26 4.4811C18.5366 3.30784 17.8627 2.11133 16.7263 1.75789C16.3205 1.63167 15.6805 1.63762 15.2886 1.77125ZM7.26126 10.7089C4.43016 13.5475 3.66146 14.3422 3.57601 14.5191C3.48005 14.7177 3.46794 14.8036 3.46722 15.29L3.46646 15.8374L3.05872 16.2509C2.83449 16.4784 2.62872 16.7084 2.60141 16.762C2.51206 16.9379 2.54299 17.1206 2.69053 17.2886C2.81071 17.4255 2.85607 17.4466 3.03038 17.4466C3.22471 17.4466 3.2471 17.4314 3.6915 16.9996C3.94447 16.7538 4.17871 16.5501 4.21201 16.5469C4.2453 16.5437 4.50381 16.5387 4.7865 16.5357C5.2334 16.531 5.32672 16.5166 5.50161 16.425C5.64056 16.3523 6.81061 15.2054 9.28618 12.7154L12.8696 9.1111L11.8788 8.11666C11.3338 7.56969 10.8769 7.12222 10.8633 7.12222C10.8497 7.12222 9.22875 8.73625 7.26126 10.7089Z" fill="#FAFAFA"/>
  </svg>`,
)}") 2 18, crosshair`;

// Types
import type { HexColor } from "@/types/color";

const rgbToHex = (rgb: string) => {
  const match = rgb.match(/\d+/g);
  if (!match) return "#000000";
  const [r, g, b] = match.map(Number);
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}` as HexColor;
};

type ColorPickerProps = {
  active: boolean;
  onColorPicked: (hex: HexColor) => void;
  onClose: () => void;
};

export const ColorPicker = ({
  active,
  onColorPicked,
  onClose,
}: ColorPickerProps) => {
  const [hoverHex, setHoverHex] = useState<HexColor | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isOverButtons, setIsOverButtons] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  // Use a ref to track the latest hoverHex so we don't need to include it in
  // the effect dependencies, which would cause the click listener to be
  // removed and re-added on every mouse move
  const hoverHexRef = useRef<HexColor | null>(null);

  // Reset state when color picker becomes inactive
  useEffect(() => {
    if (!active) {
      setIsOverButtons(false);
      setHoverHex(null);
      hoverHexRef.current = null;
      setMousePosition({ x: 0, y: 0 });
    }
  }, [active]);

  // Keep the ref in sync with state
  useEffect(() => {
    hoverHexRef.current = hoverHex;
  }, [hoverHex]);

  // bind esc key to exit color picker
  useEffect(() => {
    if (!active) return;

    const keydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", keydown);

    return () => {
      window.removeEventListener("keydown", keydown);
    };
  }, [active, onClose]);

  // Main effect for mouse interactions
  useEffect(() => {
    if (!active) return;

    const move = (e: PointerEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });

      // Temporarily disable pointer events on our overlay to get the element underneath
      const overlay = overlayRef.current;
      if (overlay) overlay.style.pointerEvents = "none";

      // Get the element directly under the mouse
      const el = document.elementFromPoint(
        e.clientX,
        e.clientY,
      ) as HTMLElement | null;

      // Re-enable pointer events on our overlay
      if (overlay) overlay.style.pointerEvents = "auto";

      // Check if we're hovering over individual customization buttons
      let isOverCustomizationButtons = false;
      if (el) {
        let current: HTMLElement | null = el;
        while (current) {
          if (current.hasAttribute("data-customization-button")) {
            isOverCustomizationButtons = true;
            break;
          }
          current = current.parentElement;
        }
      }
      setIsOverButtons(isOverCustomizationButtons);

      // Don't show color preview or sample colors when hovering over buttons
      if (isOverCustomizationButtons) {
        setHoverHex(null);
        return;
      }

      if (!el) return setHoverHex(null);

      // Always try to sample from background image when we're over an area with no meaningful color
      const backgroundImage = document.getElementById(
        "release-background-image",
      );

      // Check if we should sample the background (when over body, html, or transparent elements)
      const shouldSampleBackground =
        !el ||
        el === document.body ||
        el === document.documentElement ||
        (el.tagName === "DIV" &&
          !el.style.backgroundColor &&
          !getComputedStyle(el).backgroundColor) ||
        getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)" ||
        getComputedStyle(el).backgroundColor === "transparent";

      if (
        shouldSampleBackground &&
        backgroundImage instanceof HTMLImageElement
      ) {
        try {
          // Get the actual element's bounding rectangle
          const rect = backgroundImage.getBoundingClientRect();

          // Check if mouse is actually over the image element
          const isOverImage =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;

          if (!isOverImage) {
            setHoverHex(null);
            return;
          }

          // Create a canvas to sample the image
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          if (
            ctx &&
            backgroundImage.complete &&
            backgroundImage.naturalWidth > 0
          ) {
            // Set canvas size to match the element's display size
            canvas.width = rect.width;
            canvas.height = rect.height;

            // Calculate how the image is displayed (object-cover behavior)
            const imgAspect =
              backgroundImage.naturalWidth / backgroundImage.naturalHeight;
            const elementAspect = rect.width / rect.height;

            let drawWidth: number,
              drawHeight: number,
              offsetX = 0,
              offsetY = 0;

            if (imgAspect > elementAspect) {
              // Image is wider - fit to height
              drawHeight = rect.height;
              drawWidth = drawHeight * imgAspect;
              offsetX = (rect.width - drawWidth) / 2;
            } else {
              // Image is taller - fit to width
              drawWidth = rect.width;
              drawHeight = drawWidth / imgAspect;
              offsetY = (rect.height - drawHeight) / 2;
            }

            // Get blur and opacity settings from CSS
            const computedStyle = getComputedStyle(backgroundImage);
            const filterValue = computedStyle.filter;
            const className = backgroundImage.className;

            // Detect blur amount
            let blurPx = 0;
            const filterBlurMatch = filterValue.match(
              /blur\((\d+(?:\.\d+)?)px\)/,
            );
            if (filterBlurMatch) {
              blurPx = Number.parseFloat(filterBlurMatch[1]);
            } else {
              // Fallback: detect blur from Tailwind classes
              const blurClassMap: Record<string, number> = {
                "blur-none": 0,
                "blur-sm": 4,
                blur: 8,
                "blur-md": 12,
                "blur-lg": 16,
                "blur-xl": 24,
                "blur-2xl": 40,
                "blur-3xl": 64,
              };

              for (const [blurClass, pixels] of Object.entries(blurClassMap)) {
                if (className.includes(blurClass)) {
                  blurPx = pixels;
                  break;
                }
              }
            }

            // Apply blur using canvas filter (more accurate than downsampling)
            if (blurPx > 0) {
              ctx.filter = `blur(${blurPx}px)`;
            }

            // Draw the image with blur applied
            ctx.drawImage(
              backgroundImage,
              offsetX,
              offsetY,
              drawWidth,
              drawHeight,
            );

            // Reset filter
            ctx.filter = "none";

            // Calculate mouse position relative to the element
            const relativeX = e.clientX - rect.left;
            const relativeY = e.clientY - rect.top;

            // Sample at the calculated position
            const sampleX = Math.max(0, Math.min(relativeX, canvas.width - 1));
            const sampleY = Math.max(0, Math.min(relativeY, canvas.height - 1));

            const imageData = ctx.getImageData(sampleX, sampleY, 1, 1);
            let [r, g, b] = imageData.data;

            // Apply proper alpha blending with background
            const computedOpacity = Number.parseFloat(computedStyle.opacity);
            const bgOpacity = Number.isNaN(computedOpacity)
              ? 1.0
              : computedOpacity;

            if (bgOpacity < 1.0) {
              // Get the actual background color from the parent container
              const bgContainer = backgroundImage.parentElement;
              let bgR = 30,
                bgG = 30,
                bgB = 30; // Default fallback

              if (bgContainer) {
                const bgStyle = getComputedStyle(bgContainer);
                const bgColor = bgStyle.backgroundColor;

                if (
                  bgColor &&
                  bgColor !== "rgba(0, 0, 0, 0)" &&
                  bgColor !== "transparent"
                ) {
                  const bgMatch = bgColor.match(/\d+/g);
                  if (bgMatch && bgMatch.length >= 3) {
                    [bgR, bgG, bgB] = bgMatch.slice(0, 3).map(Number);
                  }
                }
              }

              // Proper alpha blending: finalColor = foregroundColor * alpha + backgroundColor * (1 - alpha)
              r = Math.floor(r * bgOpacity + bgR * (1 - bgOpacity));
              g = Math.floor(g * bgOpacity + bgG * (1 - bgOpacity));
              b = Math.floor(b * bgOpacity + bgB * (1 - bgOpacity));
            }

            const hex =
              `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}` as HexColor;
            setHoverHex(hex);
            return;
          }
        } catch (error) {
          // TODO — handle
          console.error("Could not sample background image:", error);
        }

        // Fallback to position-based generation if sampling fails
        // Use viewport coordinates as fallback since we don't have a specific element
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        const baseR = Math.floor(20 + x * 50);
        const baseG = Math.floor(15 + y * 45);
        const baseB = Math.floor(25 + ((x + y) / 2) * 60);
        const fallbackHex =
          `#${[baseR, baseG, baseB].map((c) => c.toString(16).padStart(2, "0")).join("")}` as HexColor;
        setHoverHex(fallbackHex);
        return;
      }

      // Try to get background color first, then text color as fallback
      const computedStyle = getComputedStyle(el);
      let color = computedStyle.backgroundColor;

      // If background is transparent, try text color
      if (!color || color === "rgba(0, 0, 0, 0)" || color === "transparent") {
        color = computedStyle.color;
      }

      // If still no color, try parent elements
      if (!color || color === "rgba(0, 0, 0, 0)" || color === "transparent") {
        let parent = el.parentElement;
        while (
          parent &&
          (!color || color === "rgba(0, 0, 0, 0)" || color === "transparent")
        ) {
          const parentStyle = getComputedStyle(parent);
          color = parentStyle.backgroundColor;
          parent = parent.parentElement;
        }
      }

      if (color && color !== "rgba(0, 0, 0, 0)" && color !== "transparent") {
        const hex = rgbToHex(color);
        setHoverHex(hex);
      } else {
        setHoverHex(null);
      }
    };

    const click = (e: MouseEvent) => {
      // Temporarily disable pointer events on our overlay to get the element underneath
      const overlay = overlayRef.current;
      if (overlay) overlay.style.pointerEvents = "none";

      // Get the element directly under the click
      const el = document.elementFromPoint(
        e.clientX,
        e.clientY,
      ) as HTMLElement | null;

      // Re-enable pointer events on our overlay
      if (overlay) overlay.style.pointerEvents = "auto";

      // Check if the click target is within individual customization buttons
      let isClickingButtons = false;
      if (el) {
        let current: HTMLElement | null = el;
        while (current) {
          if (current.hasAttribute("data-customization-button")) {
            isClickingButtons = true;
            break;
          }
          current = current.parentElement;
        }
      }

      // Only pick color if we're not clicking on the buttons
      // Use the ref to get the latest hoverHex without needing it in dependencies
      if (!isClickingButtons && hoverHexRef.current) {
        onColorPicked(hoverHexRef.current);
      }
      onClose();
    };

    window.addEventListener("pointermove", move);

    // Add a small delay to prevent the click that activated the color picker
    // from immediately triggering the close handler
    const timeoutId = setTimeout(() => {
      window.addEventListener("click", click, { once: true });
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("click", click);
    };
  }, [active, onColorPicked, onClose]);

  if (!active) return null;

  return (
    <div
      ref={overlayRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        cursor: isOverButtons ? "pointer" : DROPPER_CURSOR,
        pointerEvents: "auto",
      }}
    >
      {hoverHex && !isOverButtons && (
        <div
          className="pointer-events-none fixed z-[10001] flex items-center gap-2 rounded-lg shadow-xl"
          style={{
            left: mousePosition.x + 15,
            top: mousePosition.y - 40,
          }}
        >
          <div
            className="h-9 w-9 rounded border border-[var(--palette-border)]"
            style={{ backgroundColor: hoverHex }}
          />
        </div>
      )}
    </div>
  );
};
