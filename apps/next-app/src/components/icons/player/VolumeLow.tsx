import { cn } from "@/utils/tailwind";
import type { SVGProps } from "react";

interface VolumeLowProps
  extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  title?: string;
  size?: number;
  color?: string;
}

export const VolumeLow = ({
  title = "Volume low",
  size = 24,
  color = "currentColor",
  className,
  ...props
}: VolumeLowProps) => (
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
      fillRule="evenodd"
      clipRule="evenodd"
      d="M17.4703 8.96337C17.7648 8.67201 18.2396 8.67449 18.531 8.9689C19.327 9.77323 19.7728 10.8624 19.7728 11.9965C19.7728 13.1305 19.327 14.2197 18.531 15.024C18.2396 15.3184 17.7648 15.3209 17.4703 15.0295C17.1759 14.7382 17.1734 14.2633 17.4648 13.9689C17.9813 13.447 18.2728 12.7377 18.2728 11.9965C18.2728 11.2553 17.9813 10.5459 17.4648 10.024C17.1734 9.7296 17.1759 9.25474 17.4703 8.96337Z"
      fill={color}
    />
    <path
      d="M13.6659 4.06099C13.87 4.16471 14 4.38397 14 4.62463V19.3754C14 19.616 13.87 19.8353 13.6659 19.939C13.4617 20.0427 13.2196 20.0125 13.0437 19.8612L8.3021 15.7855H4.58729C4.26295 15.7855 4.00003 15.5058 4.00003 15.1609V8.83913C4.00003 8.49416 4.26295 8.2145 4.58729 8.2145H8.3021L13.0437 4.13882C13.2196 3.98755 13.4617 3.95727 13.6659 4.06099Z"
      fill={color}
    />
  </svg>
);
