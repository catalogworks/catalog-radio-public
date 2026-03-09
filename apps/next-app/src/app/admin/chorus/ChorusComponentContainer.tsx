import { cn } from "@/utils/tailwind";

import type { JSX } from "react";

export interface ChorusComponentContainerProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const ChorusComponentContainer: React.FC<
  ChorusComponentContainerProps
> = ({ children, className = "", ...props }): JSX.Element => {
  return (
    <div
      className={cn("border p-6 gap-4 flex flex-col rounded-xl", className)}
      {...props}
    >
      {children}
    </div>
  );
};
