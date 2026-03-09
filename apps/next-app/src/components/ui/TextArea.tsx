import * as React from "react";
import { cn } from "@/utils/tailwind";

export interface TextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "border-input flex h-35 min-h-[150px] text-foreground max-h-100 w-full resize-vertical rounded-lg border bg-background px-3 py-2 text-base placeholder:text-base placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
TextArea.displayName = "TextArea";

export { TextArea };
