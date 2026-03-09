import * as React from "react";
import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "@/utils/tailwind";

import type { JSX } from "react";

/// HEADING ///
export const headingVariants = cva("text-[var(--palette-primary)]", {
  variants: {
    variant: {
      h1: "font-bold text-8xl",
      h2: "font-medium text-2xl md:text-4xl",
      h3: "font-normal text-2xl md:text-3xl",
      h4: "font-medium text-xl",
      h5: "font-medium text-xl",
      textEmphasis: "text-base font-semibold leading-1.6",
    },
  },
});

type HeadingVariantPropType = VariantProps<typeof headingVariants>;

const headingVariantElementMap: Record<
  NonNullable<HeadingVariantPropType["variant"]>,
  string
> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  textEmphasis: "h3",
};
type HeadingTags = "h1" | "h2" | "h3" | "h4" | "h5";
type HeadingProps<T extends HeadingTags> = {
  as?: T;
} & HeadingVariantPropType &
  React.HTMLAttributes<HTMLElement>;

export const Heading = React.forwardRef(
  <T extends HeadingTags>(
    { className, as, variant = "h5", ...props }: HeadingProps<T>,
    ref: React.Ref<T>,
  ) => {
    const Component =
      as ?? (variant ? headingVariantElementMap[variant] : undefined) ?? "div";

    const componentProps = {
      className: cn(headingVariants({ variant, className })),
      ...props,
      ref,
    };

    return React.createElement(Component, componentProps);
  },
);
Heading.displayName = "Heading";

/// TEXT ///
export const textVariants = cva("text-[var(--palette-foreground)]", {
  variants: {
    variant: {
      text: "text-base font-medium tracking-wide leading-1.6",
      textEmphasis: "font-semibold text-base leading-1.6",
      textSmall: "text-sm font-medium leading-1.4",
      textSmallEmphasis: "text-sm leading-1.4 font-semibold",
      textSmallCaps:
        "text-xs tracking-wider !text-[var(--palette-foreground-dim)] uppercase",
      textTiny: "text-xs",
      textTinyEmphasis: "font-bold text-xs",
      caption: "text-sm text-[var(--palette-muted-foreground)] font-medium",
      smallHeading: "text-md text-[var(--palette-foreground-dim)] font-medium",
      actionCaption:
        "text-sm underline text-[var(--palette-accent-foreground)]",
    },
  },
});

export type TextVariantPropType = VariantProps<typeof textVariants>;

const textVariantElementMap: Record<
  NonNullable<TextVariantPropType["variant"]>,
  string
> = {
  text: "p",
  textEmphasis: "p",
  textSmall: "p",
  textSmallEmphasis: "p",
  textSmallCaps: "p",
  textTiny: "p",
  textTinyEmphasis: "p",
  caption: "span",
  smallHeading: "p",
  actionCaption: "span",
};

type Element = keyof JSX.IntrinsicElements;

type TextProps<T extends Element> = {
  as?: T;
} & TextVariantPropType &
  React.HTMLAttributes<HTMLElement>;

export const Text = React.forwardRef(
  <T extends Element>(
    { className, as, variant = "text", ...props }: TextProps<T>,
    ref: React.Ref<T>,
  ) => {
    const Component =
      as ?? (variant ? textVariantElementMap[variant] : undefined) ?? "div";

    const componentProps = {
      className: cn(textVariants({ variant, className })),
      ...props,
      ref,
    };

    return React.createElement(Component, componentProps);
  },
);

Text.displayName = "Text";
