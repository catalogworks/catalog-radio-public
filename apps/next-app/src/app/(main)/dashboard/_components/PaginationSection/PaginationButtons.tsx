// Customized pagination button to be used for the Pagination Section for the dashboard page
// This implementation is based on the Pagination component from Shadcn for PaginationLink
// but avoids passing href as a prop to the PaginationButton and adds custom styles

// Components
import { buttonVariants, type ButtonProps } from "@/components/ui/Button";
import Link from "next/link";

// Utils
import { cn } from "@/utils/tailwind";

type PaginationLinkProps = {
  isActive?: boolean;
  href?: string;
  disabled?: boolean;
} & Pick<ButtonProps, "size"> &
  Omit<React.ComponentProps<typeof Link>, "href">;

export const PaginationButton = ({
  className,
  isActive,
  size = "icon",
  href = "",
  disabled,
  ...props
}: PaginationLinkProps) => {
  return (
    <Link
      aria-current={isActive ? "page" : undefined}
      href={href}
      className={cn(
        buttonVariants({ variant: "ghost", size }),
        "aspect-square",
        isActive &&
          "border border-border hover:border-accent-foreground hover:bg-transparent",
        disabled && "pointer-events-none opacity-50",
        className,
      )}
      {...props}
    />
  );
};
PaginationButton.displayName = "PaginationButton";
