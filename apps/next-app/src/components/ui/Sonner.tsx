"use client";

import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

export const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    className="toaster group"
    toastOptions={{
      classNames: {
        toast:
          "group toast group-[.toaster]:gap-3 group-[.toaster]:bg-[var(--palette-background)] group-[.toaster]:text-[var(--palette-primary)] group-[.toaster]:border-[var(--palette-border)] group-[.toaster]:shadow-lg group-[.toaster]:py-6 group-[.toaster]:rounded-xl",
        description:
          "group-[.toast]:text-[var(--palette-muted-foreground)] group-[.toast]:text-base group-[.toast]:font-sans group-[.toast]:font-semibold",
        actionButton:
          "group-[.toast]:bg-[var(--palette-primary)] group-[.toast]:text-[var(--palette-primary-foreground)]",
        cancelButton:
          "group-[.toast]:bg-[var(--palette-muted)] group-[.toast]:text-[var(--palette-muted-foreground)]",
      },
    }}
    {...props}
  />
);
