"use client";

// Components
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

// Hooks
import { usePalette } from "@/store/PaletteContext";

// Utils
import { cn } from "@/utils/tailwind";
import { cva, type VariantProps } from "class-variance-authority";

const PlayIcon = ({
  width,
  height,
  fill,
  className,
}: {
  width: number;
  height: number;
  fill: string;
  className?: string;
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none"
    className={className}
  >
    <title>Play icon</title>
    <path
      d="M6 4.54507L18.4 11.4036C18.88 11.6687 18.88 12.3313 18.4 12.5964L6 19.4549C5.52 19.72 4.92093 19.3886 4.92093 18.8585V5.14146C4.92093 4.61134 5.52 4.28001 6 4.54507Z"
      fill={fill}
    />
  </svg>
);

const PauseIcon = ({
  width,
  height,
  fill,
  className,
}: {
  width: number;
  height: number;
  fill: string;
  className?: string;
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none"
    className={className}
  >
    <title>Pause icon</title>
    <path
      d="M15.0947 3.96094H16.8266C17.286 3.96094 17.7265 4.17274 18.0513 4.54974C18.3761 4.92675 18.5586 5.43808 18.5586 5.97125V18.0331C18.5586 18.5663 18.3761 19.0776 18.0513 19.4546C17.7265 19.8316 17.286 20.0434 16.8266 20.0434H15.0947C14.6353 20.0434 14.1948 19.8316 13.87 19.4546C13.5452 19.0776 13.3627 18.5663 13.3627 18.0331V5.97125C13.3627 5.43808 13.5452 4.92675 13.87 4.54974C14.1948 4.17274 14.6353 3.96094 15.0947 3.96094Z"
      fill={fill}
    />
    <path
      d="M7.17671 3.96094H8.90867C9.36801 3.96094 9.80854 4.17274 10.1333 4.54974C10.4582 4.92675 10.6406 5.43808 10.6406 5.97125V18.0331C10.6406 18.5663 10.4582 19.0776 10.1333 19.4546C9.80854 19.8316 9.36801 20.0434 8.90867 20.0434H7.17671C6.71736 20.0434 6.27683 19.8316 5.95203 19.4546C5.62722 19.0776 5.44475 18.5663 5.44475 18.0331V5.97125C5.44475 5.43808 5.62722 4.92675 5.95203 4.54974C6.27683 4.17274 6.71736 3.96094 7.17671 3.96094Z"
      fill={fill}
    />
  </svg>
);

const playbackButtonVariants = cva(
  "inline-flex items-center justify-center rounded-full p-0 aspect-square shrink-0 ring-offset-[var(--palette-background)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--palette-border)] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        artwork:
          "bg-background bg-opacity-60 hover:bg-opacity-90 backdrop-blur-sm",
        mobileArtwork: "bg-primary-foreground bg-opacity-70 backdrop-blur-sm",
        trackItemPlaying: "bg-[var(--palette-primary)]",
        trackItemPaused:
          "bg-[var(--palette-border)] hover:bg-[var(--palette-popover)]",
      },
      size: {
        xl: "h-18 w-18",
        lg: "h-14 w-14",
        md: "h-12 w-12",
        sm: "h-9 w-9",
        xs: "h-6 w-6",
        gridItem: "h-14 w-14",
      },
    },
    defaultVariants: {
      size: "lg",
      variant: "artwork",
    },
  },
);

type PlaybackButtonSize = NonNullable<
  VariantProps<typeof playbackButtonVariants>["size"]
>;
type PlaybackButtonVariant = NonNullable<
  VariantProps<typeof playbackButtonVariants>["variant"]
>;

interface PlaybackButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof playbackButtonVariants> {
  variant: PlaybackButtonVariant;
  size: PlaybackButtonSize;
  playing: boolean;
  loading: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export const PlaybackButton = ({
  playing,
  loading,
  disabled = false,
  size = "lg",
  variant,
  onClick,
  className,
  ...props
}: PlaybackButtonProps) => {
  const { palette } = usePalette();

  const iconConfig = {
    xl: { fill: palette.primary.DEFAULT, width: 36, height: 36 },
    lg: { fill: palette.primary.DEFAULT, width: 28, height: 28 },
    md: { fill: palette.primary.DEFAULT, width: 24, height: 24 },
    sm: { fill: palette.primary.DEFAULT, width: 18, height: 18 },
    xs: {
      fill: playing ? palette.secondary.DEFAULT : palette.primary.DEFAULT,
      width: 12,
      height: 12,
    },
    gridItem: {
      fill: palette.primary.DEFAULT,
      width: "w-7",
      height: "h-7",
    },
  } as const;

  const iconStyle = iconConfig[size];

  const getIconProps = (style: {
    width: number | string;
    height: number | string;
    fill: string;
  }) => ({
    width: typeof style.width === "number" ? style.width : 36,
    height: typeof style.height === "number" ? style.height : 36,
    fill: style.fill,
    className: cn(
      typeof style.width === "string" && style.width,
      typeof style.height === "string" && style.height,
    ),
  });

  type SpinnerSize = "xl" | "lg" | "md" | "sm" | "xs" | "2xl";

  const mapToSpinnerSize = (size: PlaybackButtonSize): SpinnerSize => {
    if (size === "gridItem") return "lg";
    return (size as SpinnerSize) ?? "lg";
  };

  return (
    <Button
      {...props}
      variant="none"
      disabled={disabled}
      onClick={onClick}
      className={cn(playbackButtonVariants({ size, variant }), className)}
    >
      {loading ? (
        <Spinner
          size={mapToSpinnerSize(size)}
          color={palette.muted.foreground}
        />
      ) : playing ? (
        <PauseIcon {...getIconProps(iconStyle)} />
      ) : (
        <PlayIcon {...getIconProps(iconStyle)} />
      )}
    </Button>
  );
};
