import * as React from "react";
import { cn } from "@/utils/tailwind";

import type { JSX } from "react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  startAdornment?: JSX.Element;
  endAdornment?: JSX.Element;
  height?: "sm" | "md";
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { className, type, startAdornment, endAdornment, height = "md", ...props },
    ref,
  ) => {
    const hasAdornment = !!startAdornment || !!endAdornment;
    return hasAdornment ? (
      <div
        className={cn(
          "flex w-full items-center justify-center rounded-lg border border-[var(--palette-border)] bg-[var(--palette-background)] py-2 text-base file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[var(--palette-muted-foreground)] focus-within:!border-[var(--palette-ring)] focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-50",
          height === "sm" ? "h-10" : "h-12",
          className,
          startAdornment && "pl-3",
          endAdornment && "pr-3",
        )}
        data-disabled={props.disabled}
      >
        {startAdornment}
        <input
          type={type}
          className="flex h-full w-full rounded-md border-none bg-transparent py-2 text-base text-[var(--palette-foreground)] shadow-none outline-none file:bg-transparent file:text-sm file:font-medium placeholder:text-base placeholder:text-[var(--palette-muted-foreground)] focus:shadow-none focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-50"
          ref={ref}
          {...props}
        />
        {endAdornment}
      </div>
    ) : (
      <input
        type={type}
        className={cn(
          "flex w-full rounded-lg px-3 py-2 bg-[var(--palette-background)] text-base text-[var(--palette-foreground)] border border-[var(--palette-border)] file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[var(--palette-muted-foreground)] focus:outline-none focus:ring-0 focus:border-[var(--palette-ring)] disabled:cursor-not-allowed disabled:opacity-50",
          height === "sm" ? "h-10" : "h-12",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
