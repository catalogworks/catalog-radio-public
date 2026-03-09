import { cn } from "@/utils/tailwind";
import type { SVGProps } from "react";

interface PauseProps extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  title?: string;
  size?: number;
  color?: string;
}

export const Pause = ({
  title = "Pause",
  size = 24,
  color = "currentColor",
  className,
  ...props
}: PauseProps) => (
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
      d="M15.0947 3.96094H16.8266C17.286 3.96094 17.7265 4.17274 18.0513 4.54974C18.3761 4.92675 18.5586 5.43808 18.5586 5.97125V18.0331C18.5586 18.5663 18.3761 19.0776 18.0513 19.4546C17.7265 19.8316 17.286 20.0434 16.8266 20.0434H15.0947C14.6353 20.0434 14.1948 19.8316 13.87 19.4546C13.5452 19.0776 13.3627 18.5663 13.3627 18.0331V5.97125C13.3627 5.43808 13.5452 4.92675 13.87 4.54974C14.1948 4.17274 14.6353 3.96094 15.0947 3.96094Z"
      fill={color}
    />
    <path
      d="M7.17671 3.96094H8.90867C9.36801 3.96094 9.80854 4.17274 10.1333 4.54974C10.4582 4.92675 10.6406 5.43808 10.6406 5.97125V18.0331C10.6406 18.5663 10.4582 19.0776 10.1333 19.4546C9.80854 19.8316 9.36801 20.0434 8.90867 20.0434H7.17671C6.71736 20.0434 6.27683 19.8316 5.95203 19.4546C5.62722 19.0776 5.44475 18.5663 5.44475 18.0331V5.97125C5.44475 5.43808 5.62722 4.92675 5.95203 4.54974C6.27683 4.17274 6.71736 3.96094 7.17671 3.96094Z"
      fill={color}
    />
  </svg>
);
