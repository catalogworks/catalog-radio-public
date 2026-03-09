import { cn } from "@/utils/tailwind";
import type { SVGProps } from "react";

interface AddPersonProps
  extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  title?: string;
  size?: number;
  color?: string;
}

export const AddPerson = ({
  title = "Add person",
  size = 24,
  color = "currentColor",
  className,
  ...props
}: AddPersonProps) => (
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
      d="M7.39124 3.64124C8.28204 2.75044 9.49022 2.25 10.75 2.25C12.0098 2.25 13.218 2.75044 14.1088 3.64124C14.9996 4.53204 15.5 5.74022 15.5 7C15.5 8.25978 14.9996 9.46796 14.1088 10.3588C13.218 11.2496 12.0098 11.75 10.75 11.75C9.49022 11.75 8.28204 11.2496 7.39124 10.3588C6.50044 9.46796 6 8.25978 6 7C6 5.74022 6.50044 4.53204 7.39124 3.64124ZM10.75 3.75C9.88805 3.75 9.0614 4.09241 8.4519 4.7019C7.84241 5.3114 7.5 6.13805 7.5 7C7.5 7.86195 7.84241 8.6886 8.4519 9.2981C9.0614 9.90759 9.88805 10.25 10.75 10.25C11.612 10.25 12.4386 9.90759 13.0481 9.2981C13.6576 8.6886 14 7.86195 14 7C14 6.13805 13.6576 5.3114 13.0481 4.7019C12.4386 4.09241 11.612 3.75 10.75 3.75Z"
      fill="currentColor"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M14 19C14 18.5858 14.3358 18.25 14.75 18.25H20.75C21.1642 18.25 21.5 18.5858 21.5 19C21.5 19.4142 21.1642 19.75 20.75 19.75H14.75C14.3358 19.75 14 19.4142 14 19Z"
      fill="currentColor"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M17.75 15.25C18.1642 15.25 18.5 15.5858 18.5 16V22C18.5 22.4142 18.1642 22.75 17.75 22.75C17.3358 22.75 17 22.4142 17 22V16C17 15.5858 17.3358 15.25 17.75 15.25Z"
      fill="currentColor"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M8.75 15.75C7.88805 15.75 7.0614 16.0924 6.4519 16.7019C5.84241 17.3114 5.5 18.138 5.5 19V21C5.5 21.4142 5.16421 21.75 4.75 21.75C4.33579 21.75 4 21.4142 4 21V19C4 17.7402 4.50044 16.532 5.39124 15.6412C6.28204 14.7504 7.49022 14.25 8.75 14.25H12.75C13.1642 14.25 13.5 14.5858 13.5 15C13.5 15.4142 13.1642 15.75 12.75 15.75H8.75Z"
      fill="currentColor"
    />
  </svg>
);
