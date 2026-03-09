import { cn } from "@/utils/tailwind";
import type { SVGProps } from "react";

interface PlayProps extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  title?: string;
  size?: number;
  color?: string;
}

export const Play = ({
  title = "Play",
  size = 24,
  color = "currentColor",
  className,
  ...props
}: PlayProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("select-none", className)}
    style={{ color }}
    {...props}
  >
    <title>{title}</title>
    <path
      d="M18.5597 11.4035C19.039 11.6686 19.039 12.3313 18.5597 12.5963L6.15913 19.4548C5.67987 19.7199 5.08081 19.3886 5.08081 18.8584L5.08081 5.1414C5.08081 4.61128 5.67988 4.27995 6.15913 4.54501L18.5597 11.4035Z"
      fill={color}
    />
  </svg>
);
