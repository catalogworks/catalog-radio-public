import { cn } from "@/utils/tailwind";
import type { SVGProps } from "react";

interface EditProps extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  title?: string;
  size?: number;
  color?: string;
}

export const Edit = ({
  title = "Edit",
  size = 24,
  color = "currentColor",
  className,
  ...props
}: EditProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("select-none", className)}
    style={{ color }}
    {...props}
  >
    <title>{title}</title>
    <path
      d="M15.4263 0.573703C14.6612 -0.19139 13.4165 -0.191078 12.652 0.573703L1.78128 11.4447C1.76672 11.4593 1.60279 11.6297 1.56033 11.7252L0.0549317 15.1073C-0.0519838 15.3473 4.44135e-05 15.6284 0.185964 15.8141C0.307433 15.9355 0.469808 16 0.634989 16C0.722049 16 0.809733 15.982 0.892792 15.9451L4.2749 14.4397C4.37002 14.3973 4.54071 14.2333 4.55536 14.2188L15.4263 3.3481C15.797 2.97746 16.0012 2.48477 16.0012 1.96075C16.0012 1.43677 15.797 0.943983 15.4263 0.573703ZM14.5289 2.45036L3.65789 13.3214C3.65607 13.3233 3.65503 13.3254 3.65326 13.327L1.88663 14.1134L2.67309 12.3468C2.67465 12.345 2.67678 12.344 2.67865 12.3422L13.5494 1.47118C13.8113 1.20927 14.2677 1.20958 14.529 1.47144C14.6598 1.6019 14.7319 1.77576 14.7319 1.96075C14.7319 2.14573 14.6597 2.31954 14.5289 2.45036Z"
      fill="currentColor"
    />
  </svg>
);
