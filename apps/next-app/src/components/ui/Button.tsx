import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/utils/tailwind";

// Base classes that apply to all buttons
const baseButtonClasses =
  "inline-flex items-center will-change-transform justify-center rounded-lg font-semibold font-sans text-base leading-none ring-offset-[var(--palette-background)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--palette-border)] disabled:pointer-events-none disabled:opacity-50";

// Base classes for main buttons
const mainButtonBase =
  "h-12 w-full select-none whitespace-nowrap hover:scale-101 active:scale-99 px-6 transition-all duration-150";

// Base classes for text buttons
const textButtonBase =
  "!p-0 !px-0 !h-fit !w-fit font-medium text-sm hover:underline active:underline active:opacity-75";

// Base classes for icon buttons
const iconButtonBase =
  "min-h-11 min-w-11 max-w-11 max-h-11 aspect-square hover:scale-101 active:scale-99";

// Base classes for icon circle button
const iconCircleBase =
  "w-6 !max-h-6 !max-w-6 aspect-square p-1 rounded-full bg-[var(--palette-secondary)] hover:bg-[var(--palette-secondary-hover)] active:bg-[var(--palette-secondary-active)] select-none";

const buttonVariants = cva(baseButtonClasses, {
  variants: {
    variant: {
      // Main Button Variants
      default: cn(
        mainButtonBase,
        "bg-[var(--palette-primary)] text-[var(--palette-primary-foreground)] hover:bg-[var(--palette-primary-hover)] active:bg-[var(--palette-primary-active)]",
      ),
      secondary: cn(
        mainButtonBase,
        "bg-[var(--palette-secondary)] text-[var(--palette-secondary-foreground)] hover:bg-[var(--palette-secondary-hover)] active:bg-[var(--palette-secondary-active)]",
      ),
      destructive: cn(
        mainButtonBase,
        "bg-[var(--palette-secondary)] text-destructive hover:bg-[var(--palette-secondary-hover)] active:bg-[var(--palette-secondary-active)]",
      ),
      outline: cn(
        mainButtonBase,
        "bg-transparent text-[var(--palette-foreground)] border border-[var(--palette-primary)] hover:opacity-85 active:opacity-65",
      ),
      outlineSecondary: cn(
        mainButtonBase,
        "bg-transparent text-[var(--palette-foreground)] border border-[var(--palette-accent)] hover:opacity-85 active:opacity-65",
      ),
      brand: cn(
        mainButtonBase,
        "bg-brand text-[var(--palette-primary-foreground)] active:opacity-75",
      ),
      primaryDropdownTrigger: cn(
        mainButtonBase,
        "bg-[var(--palette-primary)] text-[var(--palette-primary-foreground)] hover:bg-[var(--palette-primary-hover)] active:bg-[var(--palette-primary)]",
      ),

      // Icon Button Variants
      icon: cn(
        iconButtonBase,
        "bg-[var(--palette-secondary)] hover:bg-[var(--palette-secondary-hover)] active:bg-[var(--palette-secondary-active)]",
      ),
      iconOutline: cn(
        iconButtonBase,
        "bg-transparent border border-[var(--palette-primary)] hover:opacity-85 active:opacity-65",
      ),
      iconOutlineSecondary: cn(
        iconButtonBase,
        "bg-transparent border border-[var(--palette-border)] hover:opacity-85 active:opacity-65",
      ),
      iconGhost: cn(iconButtonBase, "bg-transparent"),
      iconCircle: iconCircleBase,

      // Text Button Variants
      text: cn(textButtonBase, "text-[var(--palette-secondary-foreground)]"),
      textSecondary: cn(textButtonBase, "text-[var(--palette-foreground-dim)]"),
      textUnderline: cn(
        textButtonBase,
        "text-[var(--palette-secondary-foreground)] underline hover:text-[var(--palette-muted-foreground)]",
      ),
      textUnderlineSecondary: cn(
        textButtonBase,
        "text-[var(--palette-muted-foreground)] underline hover:text-[var(--palette-foreground)]",
      ),

      // Use to remove all styles from Button
      none: "",

      // FOLLOWING VARIANTS REMAIN FOR BACKWARDS COMPATIBILITY
      ghost:
        "hover:bg-[var(--palette-accent)] hover:text-[var(--palette-accent-foreground)]",
      link: "font-sans font-[400] underline-offset-4 hover:underline",
    },
    size: {
      custom: "",
      sm: "h-9 rounded-xl text-sm font-medium",
      lg: "h-11 rounded-lg px-8",
      icon: "h-11 w-11",
      iconSmall: "min-h-9 min-w-9 max-w-9 max-h-9",
      iconXtraSmall: "min-h-8 min-w-8 max-w-8 max-h-8",
    },
    widthMode: {
      full: "w-full",
      fit: "w-fit",
      constrained: "w-full max-w-[180px]",
    },
  },
  defaultVariants: {
    variant: "default",
  },
  compoundVariants: [
    {
      size: "sm",
      widthMode: undefined,
      className: "w-fit px-3",
    },
    {
      size: undefined,
      widthMode: undefined,
      className: "w-full",
    },
  ],
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  as?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      widthMode,
      asChild = false,
      as = "button",
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : as;
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, widthMode, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
