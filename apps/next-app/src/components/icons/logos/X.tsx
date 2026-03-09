import { cn } from "@/utils/tailwind";
import type { SVGProps } from "react";

interface XProps extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  title?: string;
  size?: number;
  color?: string;
}

export const X = ({
  title = "X",
  size = 24,
  color = "currentColor",
  className,
  ...props
}: XProps) => (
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
      d="M4.07406 4.37576C4.19086 4.14526 4.42732 4 4.68572 4H8.58697C8.80541 4 9.01077 4.10407 9.13994 4.28022L19.8673 18.9088C20.0201 19.1172 20.0427 19.3937 19.9259 19.6242C19.8091 19.8547 19.5727 20 19.3143 20H15.413C15.1946 20 14.9892 19.8959 14.8601 19.7198L4.13275 5.09121C3.97994 4.88284 3.95725 4.60625 4.07406 4.37576ZM6.03889 5.37143L15.7605 18.6286H17.9611L8.23949 5.37143H6.03889Z"
      fill="currentColor"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M19.7572 4.47867C20.0109 4.74646 20.0109 5.18063 19.7572 5.44842L13.8915 11.64C13.6378 11.9078 13.2265 11.9078 12.9728 11.64C12.7191 11.3722 12.7191 10.938 12.9728 10.6702L18.8385 4.47867C19.0922 4.21089 19.5035 4.21089 19.7572 4.47867ZM11.7607 12.9194C12.0144 13.1871 12.0144 13.6213 11.7607 13.8891L5.89853 20.077C5.64483 20.3448 5.23352 20.3448 4.97982 20.077C4.72613 19.8092 4.72613 19.375 4.97982 19.1072L10.842 12.9194C11.0957 12.6516 11.507 12.6516 11.7607 12.9194Z"
      fill="currentColor"
    />
  </svg>
);
