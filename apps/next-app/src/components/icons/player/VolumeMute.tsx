import { cn } from "@/utils/tailwind";
import type { SVGProps } from "react";

interface VolumeMuteProps
  extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  title?: string;
  size?: number;
  color?: string;
}

export const VolumeMute = ({
  title = "Volume muted",
  size = 24,
  color = "currentColor",
  className,
  ...props
}: VolumeMuteProps) => (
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
      d="M16.2197 9.12535C16.5126 8.79261 16.9874 8.79261 17.2803 9.12535L18.75 10.795L20.2197 9.12535C20.5126 8.79261 20.9874 8.79261 21.2803 9.12535C21.5732 9.4581 21.5732 9.9976 21.2803 10.3303L19.8107 12L21.2803 13.6697C21.5732 14.0024 21.5732 14.5419 21.2803 14.8746C20.9874 15.2074 20.5126 15.2074 20.2197 14.8746L18.75 13.205L17.2803 14.8746C16.9874 15.2074 16.5126 15.2074 16.2197 14.8746C15.9268 14.5419 15.9268 14.0024 16.2197 13.6697L17.6893 12L16.2197 10.3303C15.9268 9.9976 15.9268 9.4581 16.2197 9.12535Z"
      fill={color}
    />
    <path
      d="M12.6658 4.06099C12.87 4.16471 13 4.38397 13 4.62463V19.3754C13 19.616 12.87 19.8353 12.6658 19.939C12.4617 20.0427 12.2196 20.0125 12.0436 19.8612L7.30207 15.7855H3.58726C3.26292 15.7855 3 15.5058 3 15.1609V8.83913C3 8.49416 3.26292 8.2145 3.58726 8.2145H7.30207L12.0436 4.13882C12.2196 3.98755 12.4617 3.95727 12.6658 4.06099Z"
      fill={color}
    />
  </svg>
);
