import { cn } from "@/utils/tailwind";
import type { SVGProps } from "react";

interface AddImageProps
  extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  title?: string;
  size?: number;
  color?: string;
}

export const AddImage = ({
  title = "Upload image",
  size = 20,
  color = "currentColor",
  className,
  ...props
}: AddImageProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("select-none", className)}
    style={{ color }}
    {...props}
  >
    <title>{title}</title>
    <path
      d="M12.5 6.66675H12.5083"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.4167 17.5H5C4.33696 17.5 3.70107 17.2366 3.23223 16.7678C2.76339 16.2989 2.5 15.663 2.5 15V5C2.5 4.33696 2.76339 3.70107 3.23223 3.23223C3.70107 2.76339 4.33696 2.5 5 2.5H15C15.663 2.5 16.2989 2.76339 16.7678 3.23223C17.2366 3.70107 17.5 4.33696 17.5 5V10.4167"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.5 13.3334L6.66667 9.16677C7.44 8.4226 8.39333 8.4226 9.16667 9.16677L12.5 12.5001"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11.668 11.6666L12.5013 10.8333C13.0596 10.2966 13.7096 10.1466 14.3196 10.3833"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.332 15.8333H18.332"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.832 13.3333V18.3333"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
