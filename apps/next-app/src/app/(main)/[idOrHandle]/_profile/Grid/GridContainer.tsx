import { cn } from "@/utils/tailwind";

export const GridContainer = ({
  isCollection = false,
  children,
}: { isCollection?: boolean; children: React.ReactNode }) => (
  <div
    className={cn(
      "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4",
      isCollection && "lg:grid-cols-5",
    )}
  >
    {children}
  </div>
);
